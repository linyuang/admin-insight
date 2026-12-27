
export const HomeRouterConfig = {
  index: true,
  Component: Home,
  handle: {
    title: 'Home',
    breadcrumb: 'Home',
  }
}

export default function Home() {
  return (
    <>
      <h1>home</h1>
    </>
  )
}