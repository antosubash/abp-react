import { CommentList } from '@/components/comment/CommentList'
import { PageHeader } from '@/components/shared/PageHeader'
import { MessageSquare } from 'lucide-react'

export default function CmsCommentsPage() {
  return (
    <div className="stack stack--lg">
      <PageHeader
        icon={<MessageSquare />}
        eyebrow="Content"
        title="Comments"
        description="Read, edit and moderate what visitors say on your pages and posts."
      />
      <CommentList />
    </div>
  )
}
