import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import ChatLobby from "@/pages/ChatLobby"
import FleetManage from "@/pages/FleetManage"

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ChatLobby />} />
        <Route path="/fleet" element={<FleetManage />} />
      </Routes>
    </Router>
  )
}
