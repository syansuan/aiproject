"""Agent 主循环：架构保证的首轮检索 + while 多轮工具调用 + 强制收卷。

用法（在 server/ 目录下）：
    .\\.venv\\Scripts\\python agent.py "RAG 和 SSE 都给我讲讲"

与 fc_demo.py 的分工：
    fc_demo = 两段式（1 次注入 + 1 轮工具往返），FC 工程化的展品，不再动；
    agent   = 主循环版——首轮检索仍由代码无条件执行（架构保证不变），
              之后进入 while 循环：模型要多少轮工具就执行多少轮，
              直到模型给出文字答案，或跑满 MAX_ROUNDS 强制收卷。
"""

import datetime
import json
import sys

from fc_demo import (
    CHAT_MODEL,
    CHAT_URL,
    SYSTEM_PROMPT as BASE_PROMPT,
    TOOLS as BASE_TOOLS,
    run_tool as base_run_tool,
)
import embed

MAX_ROUNDS = 5  # 防死循环：模型可能反复要求调工具而不给出最终回答
SYSTEM_PROMPT = BASE_PROMPT + " 可用工具还有 calculate（算数学表达式）、get_current_time（查当前日期时间）。"
TOOLS = BASE_TOOLS + [
    {
        "type": "function",
        "function": {
            "name": "calculate",
            "description": "计算数学表达式，如 123*456、(10+5)/3",
            "parameters": {
                "type": "object",
                "properties": {
                    "expression": {"type": "string", "description": "要算的数学表达式"}
                },
                "required": ["expression"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_current_time",
            "description": "查询当前日期时间",
            "parameters": {"type": "object", "properties": {}},
        },
    },
]


def run_tool(name, arguments):
    if name == "calculate":
        expression = arguments.get("expression", "")
        if not isinstance(expression, str) or not expression.strip():
            return "错误：缺少有效的 expression 参数"
        try:
            return str(eval(expression, {"__builtins__": {}}, {}))
        except Exception as e:
            return f"错误：计算失败 {e}"
    if name == "get_current_time":
        return datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    return base_run_tool(name, arguments)


def main():
    embed.load_env()
    question = sys.argv[1]

    post_data = {
        "model": CHAT_MODEL,
        "tools": TOOLS,
        "stream": False,
        "temperature": 0,
        "tool_choice": "auto",
    }

    # messages 是对话的唯一事实源。形状（多轮版）：
    # [system, user, user(首轮检索资料), assistant(tool_calls), tool(结果), ..., assistant(最终答案)]
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": question},
    ]

    # 架构保证：首轮检索由代码无条件执行，不交给模型自觉。
    first_result = run_tool("search_knowledge", {"query": question})
    messages.append(
        {
            "role": "user",
            "content": f"[系统已检索的资料]\n{first_result}\n\n请基于以上资料回答最初的问题。",
        }
    )

    # 主循环：模型返回文字就结束；返回 tool_calls 就执行工具并把结果入史。
    for _ in range(MAX_ROUNDS):
        resp = embed._post(CHAT_URL, {**post_data, "messages": messages})
        msg = resp["choices"][0]["message"]
        messages.append(msg)

        if not msg.get("tool_calls"):
            print(msg.get("content") or "（模型未给出文字回答，可能仍在调用工具）")
            return

        for tool_call in msg["tool_calls"]:
            tool_content = tool_call[tool_call["type"]]
            try:
                arguments = json.loads(tool_content["arguments"])
            except json.JSONDecodeError:
                arguments = {}
            result = run_tool(tool_content["name"], arguments)
            messages.append(
                {"role": "tool", "tool_call_id": tool_call["id"], "content": result}
            )

    # 跑满 MAX_ROUNDS 仍未给出文字答案：禁止再调工具，强制基于已有资料收卷。
    messages.append(
        {"role": "user", "content": "不要再调用工具，基于以上所有已检索的资料，给出最终回答"}
    )
    resp = embed._post(
        CHAT_URL,
        {**post_data, "tool_choice": "none", "messages": messages},
    )
    msg = resp["choices"][0]["message"]
    print(msg.get("content") or "（模型未给出文字回答，可能仍在调用工具）")


if __name__ == "__main__":
    main()
