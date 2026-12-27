import { Cases } from './Cases'
import { Practice } from './Practice'
import { Cards } from './Cards'
import { Progress } from './Progress'
import { MysteryReports, ErrorExercise } from './Challenges'
import { useLearning } from '../../stores/learning'
import '../../styles/learning.css'

const pages: Record<string, typeof Cases> = {
  '/cases': Cases,
  '/practice': Practice,
  '/flashcards': Cards,
  '/progress': Progress,
  '/mystery': MysteryReports,
  '/find-error': ErrorExercise,
}
export default function Learning({ path }: { path: string }) {
  const Page = pages[path]
  const failed = useLearning((s) => s.failed)
  return (
    <div className="learning-area">
      {failed && (
        <p role="alert">
          Learning storage is unavailable or unreadable. Changes may last only in this tab.
        </p>
      )}
      <Page />
      <p className="learning-foot">
        Fictional exercises for education only. Independent clinical and educational review is
        pending.
      </p>
    </div>
  )
}
