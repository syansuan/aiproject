"""Agent 主循环：架构保证的首轮检索 + while 多轮工具调用 + 强制收卷。

用法（在 server/ 目录下）：
    .\\.venv\\Scripts\\python agent.py "RAG 和 SSE 都给我讲讲"

与 fc_demo.py 的分工：
    fc_demo = 两段式（1 次注入 + 1 轮工具往返），FC 工程化的展品，不再动；
    agent   = 主循环版——首轮检索仍由代码无条件执行（架构保证不变），
              之后进入 while 循环：模型要多少轮工具就执行多少轮，
              直到模型给出文字答案，或跑满 MAX_ROUNDS 强制收卷。

复用 fc_demo 的零件（这就是 Python 版的「逻辑复用」，相当于 React 的自定义 hook）：
    run_tool / TOOLS / SYSTEM_PROMPT / CHAT_URL / CHAT_MODEL

TODO 总览（你的任务，两个）：
    TODO 1  主循环 while（参照 git show 32fc796:server/fc_demo.py 的 main 循环体，
            但注意：首轮检索已经前置做完了，你的循环从第一次「问模型」开始）
    TODO 2  强制收卷（跑满 MAX_ROUNDS 仍没拿到文字答案时）
"""

from pathlib import Path
import json
import sys

from fc_demo import (
    CHAT_URL, CHAT_MODEL,
    TOOLS as BASE_TOOLS, run_tool as base_run_tool, SYSTEM_PROMPT as BASE_PROMPT,
)
import embed
import datetime

ROOT = Path(__file__).resolve().parent.parent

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
            "description": "计算出当前日期时间",
            "parameters": {
                "type": "object",
                "properties": {
                    "expression": {"type": "string", "description": "给出当前日期时间"}
                },
                "required": ["expression"],
            },
        },
    },
]

def run_tool(name, arguments):
    if name == "calculate":
        expression = arguments.get("expression",'')
        try:
           return str(eval(expression, {"__builtins__": {}}, {}))
        except Exception as e:
            return f"错误：计算失败 {e}"
    elif name == "get_current_time":
        return datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        pass
    else:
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
    #   [system, user, user(首轮检索资料), assistant(tool_calls), tool(结果),
    #    assistant(tool_calls), tool(结果), ..., assistant(最终答案)]
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": question},
    ]

    # ---- 架构保证（与 fc_demo 相同，原样搬）：首轮检索由代码无条件执行 ----
    first_result = run_tool("search_knowledge", {"query": question})
    messages.append({
        "role": "user",
        "content": f"[系统已检索的资料]\n{first_result}\n\n请基于以上资料回答最初的问题。",
    })

    # ---- TODO 1：主循环（你的任务）----
    # 参照 git show 32fc796:server/fc_demo.py 里 main 的 for 循环体，注意三点差异：
    #   a) 循环从「调模型」开始（首轮检索已做完，不要再重复检索注入）
    #   b) 模型返回文字（没有 tool_calls）→ print 答案并 return，循环结束
    #   c) 模型返回 tool_calls → 执行工具、结果以 tool 消息入史（带 tool_call_id），
    #      然后进入下一轮
    # 跑满 MAX_ROUNDS 还没拿到文字答案时，不要直接 return 空手而归——
    # 掉到下面的 TODO 2 强制收卷。
    #
    # 你的代码写在这里：
   
    for round_i in range(MAX_ROUNDS):
        resp = embed._post(CHAT_URL, {**post_data, "messages": messages})
        msg = resp["choices"][0]["message"]
        messages.append(msg)
        if not msg.get("tool_calls"):
            print(msg.get("content") or "（模型未给出文字回答，可能仍在调用工具）")
            return    
        for tool_call in msg["tool_calls"]:
             tool_content = tool_call[tool_call["type"]]
             arguments = json.loads(tool_content["arguments"])
             result = run_tool(tool_content["name"], arguments)
             messages.append(
                 {"role": "tool", "tool_call_id": tool_call["id"], "content": result}
             )        

        
        

    # ---- TODO 2：强制收卷（你的任务）----
    # 走到这里 = 跑满 MAX_ROUNDS 模型还在要工具。策略（压缩计划 11.04 定过的）：
    #   再调最后一次接口，tool_choice 设为 "none"（禁止再调工具），
    #   并在 messages 里追加一条 user 消息，明确要求「不要再调用工具，
    #   基于以上所有已检索的资料，给出最终回答」。
    #   打印这次返回的 content。
    #
    # 你的代码写在这里：
    messages.append({"role": "user", "content": "不要再调用工具，基于以上所有已检索的资料，给出最终回答"})
    resp = embed._post(CHAT_URL, {**post_data, "tool_choice": "none", 
                                  "messages":messages})
    msg = resp["choices"][0]["message"]
    print(msg.get("content") or "（模型未给出文字回答，可能仍在调用工具）")

if __name__ == "__main__":
    main()
