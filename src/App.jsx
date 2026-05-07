import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './services/authContext'
import Login from './pages/Login'
import Registration from './pages/Registration'
import ProfileSetup from './pages/ProfileSetup'
import LearnerDashboard from './pages/LearnerDashboard'
import LearnerMatchRequests from './pages/LearnerMatchRequests'
import MatchResults from './pages/MatchResults'
import AIStudyBot from './pages/AIStudyBot'
import BookSession from './pages/BookSession'
import UploadMaterials from './pages/UploadMaterials'
import LearnerProfile from './pages/LearnerProfile'
import LearnerSettings from './pages/LearnerSettings'
import Messaging from './pages/Messaging'
import TutorDashboard from './pages/TutorDashboard'
import TutorProfile from './pages/TutorProfile'
import TutorSettings from './pages/TutorSettings'
import TutorLearners from './pages/TutorLearners'
import MatchRequests from './pages/MatchRequests'
import ReportDispute from './pages/ReportDispute'
import SessionManager from './pages/SessionManager'
import Sessions from './pages/Sessions'
import Earnings from './pages/Earnings'
import VerificationForm from './pages/VerificationForm'
import AdminDashboard from './pages/AdminDashboard'
import AdminSettings from './pages/AdminSettings'
import UserManagement from './pages/UserManagement'
import TutorApprovals from './pages/TutorApprovals'
import Disputes from './pages/Disputes'
import PaymentVerify from './pages/PaymentVerify'
import SupportChat from './pages/SupportChat'
import AdminSupport from './pages/AdminSupport'

function ProtectedRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" />
}

function P({ children }) {
  return <ProtectedRoute>{children}</ProtectedRoute>
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Registration />} />
      <Route path="/profile-setup" element={<P><ProfileSetup /></P>} />
      <Route path="/dashboard" element={<P><LearnerDashboard /></P>} />
      <Route path="/requests" element={<P><LearnerMatchRequests /></P>} />
      <Route path="/matches" element={<P><MatchResults /></P>} />
      <Route path="/ai-bot" element={<P><AIStudyBot /></P>} />
      <Route path="/book-session" element={<P><BookSession /></P>} />
      <Route path="/materials" element={<P><UploadMaterials /></P>} />
      <Route path="/profile" element={<P><LearnerProfile /></P>} />
      <Route path="/settings" element={<P><LearnerSettings /></P>} />
      <Route path="/messages" element={<P><Messaging /></P>} />
      <Route path="/sessions" element={<P><Sessions /></P>} />
      <Route path="/tutor" element={<P><TutorDashboard /></P>} />
      <Route path="/tutor/requests" element={<P><MatchRequests /></P>} />
      <Route path="/report" element={<P><ReportDispute /></P>} />
      <Route path="/tutor/sessions" element={<P><SessionManager /></P>} />
      <Route path="/tutor/earnings" element={<P><Earnings /></P>} />
      <Route path="/tutor/verify" element={<P><VerificationForm /></P>} />
      <Route path="/tutor/learners" element={<P><TutorLearners /></P>} />
      <Route path="/tutor/profile" element={<P><TutorProfile /></P>} />
      <Route path="/tutor/settings" element={<P><TutorSettings /></P>} />
      <Route path="/admin" element={<P><AdminDashboard /></P>} />
      <Route path="/admin/settings" element={<P><AdminSettings /></P>} />
      <Route path="/admin/users" element={<P><UserManagement /></P>} />
      <Route path="/admin/approvals" element={<P><TutorApprovals /></P>} />
      <Route path="/admin/disputes" element={<P><Disputes /></P>} />
      <Route path="/payment/verify" element={<P><PaymentVerify /></P>} />
      <Route path="/support" element={<P><SupportChat /></P>} />
      <Route path="/admin/support" element={<P><AdminSupport /></P>} />
    </Routes>
  )
}