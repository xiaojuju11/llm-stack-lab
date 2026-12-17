import React, { useRef, useState } from 'react'

export default function index() {
    const inputRef = useRef(null)
    const [output, setOutput] = useState('')

    const send = async () => {
        if (!inputRef.current.value) {
            return
        }
        setOutput('思考着...')

        const endpoint = 'http://localhost:8000/chat/completions'
        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer sk-e7e33595cc6b4111a2417a31f0d954aa`,
        }

        const response = await fetch(endpoint, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                model: 'deepseek-flash',
                messages: [{role: 'user', content: inputRef.current.value}],
                stream: true
            })
        })
        // 非流式响应
        // const data = await response.json()
        // setOutput(data.choices[0].message.content)


    }
    return (
        <div>
            <div className="input">
                <input type="text" placeholder="请输入" ref={inputRef} />
                <button onClick={send}>发送</button>
            </div>
            <div className="output">{output}</div>
        </div>
    )
}
