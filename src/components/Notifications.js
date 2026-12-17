import React from 'react'

export default function Notifications({ messages }) {
  return (
    messages.length > 0 && (
      <div className="notifications-center" role="status">
        {messages.map((message, index) => {
          return (
            <div className="message" key={message.id ?? index}>
              {message.text}
            </div>
          )
        })}
      </div>
    )
  )
}
