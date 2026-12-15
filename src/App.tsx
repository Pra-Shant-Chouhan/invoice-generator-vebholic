import './App.css'
import { Button } from './components/ui/button'

function App() {

  return (
    <>
     <h1 className="text-3xl font-bold underline text-blue-500">
        Welcome to Vite
        <Button variant="default" size="default">
          Default Button
        </Button>
      </h1>
    </>
  )
}

export default App
