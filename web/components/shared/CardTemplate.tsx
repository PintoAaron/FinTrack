import React from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../ui/card'

const CardTemplate = ({
  title,
  description,
  content,
  footer,
  className,
}: {
  title?: React.ReactNode
  description?: React.ReactNode
  content?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) => {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
        <CardContent className="p-0">{content}</CardContent>
        <CardFooter>{footer}</CardFooter>
      </CardHeader>
    </Card>
  )
}

export default CardTemplate
