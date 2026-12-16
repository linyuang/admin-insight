import { useParams } from 'react-router'
export default function UserDetail() {
  const params = useParams()
  return (
    <>
      <h1>User Detail</h1>
      <p>ID: {params.id}</p>
    </>
  )
}
