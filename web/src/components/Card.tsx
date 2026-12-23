import type { ReactNode } from 'react'
import './Card.css'

interface CardProps {
  as?: 'div' | 'li'
  children: ReactNode
}

function Card({ as: Tag = 'div', children }: CardProps) {
  return <Tag className="card">{children}</Tag>
}

export default Card
