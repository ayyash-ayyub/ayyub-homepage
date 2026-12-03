import '../styles/fonts.css'
import Layout from '../components/layouts/main'
import Chakra from '../components/chakra'
import VisitorGate from '../components/visitor-gate'

if (typeof window !== 'undefined') {
  window.history.scrollRestoration = 'manual'
}

function Website({ Component, pageProps, router }) {
  return (
    <Chakra cookies={pageProps.cookies}>
      <VisitorGate />
      <Layout router={router}>
        <Component {...pageProps} key={router.route} />
      </Layout>
    </Chakra>
  )
}

export default Website
