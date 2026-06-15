import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "@/components/Navbar";
import { useAuthStore } from "@/stores/authStore";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import CoachList from "@/pages/CoachList";
import CoachDetail from "@/pages/CoachDetail";
import BookingPage from "@/pages/BookingPage";
import MyCourses from "@/pages/MyCourses";
import BookingDetail from "@/pages/BookingDetail";
import ReviewForm from "@/pages/ReviewForm";
import Profile from "@/pages/Profile";
import TrainingNoteForm from "@/pages/TrainingNoteForm";
import CoachBookings from "@/pages/coach/CoachBookings";
import CoachTimeSlots from "@/pages/coach/CoachTimeSlots";
import CoachMembers from "@/pages/coach/CoachMembers";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminCoaches from "@/pages/admin/AdminCoaches";
import AdminBookings from "@/pages/admin/AdminBookings";

function RequireAuth({ children, role }: { children: React.ReactNode; role?: string }) {
  const { user, token } = useAuthStore();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (role && user && user.role !== role) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function AppContent() {
  const { fetchUser, token } = useAuthStore();

  useEffect(() => {
    if (token) {
      fetchUser();
    }
  }, [token]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/coaches" element={<CoachList />} />
          <Route path="/coaches/:id" element={<CoachDetail />} />

          <Route
            path="/coaches/:id/book"
            element={
              <RequireAuth role="member">
                <BookingPage />
              </RequireAuth>
            }
          />

          <Route
            path="/my-courses"
            element={
              <RequireAuth>
                <MyCourses />
              </RequireAuth>
            }
          />

          <Route
            path="/bookings/:id"
            element={
              <RequireAuth>
                <BookingDetail />
              </RequireAuth>
            }
          />

          <Route
            path="/reviews/create"
            element={
              <RequireAuth role="member">
                <ReviewForm />
              </RequireAuth>
            }
          />

          <Route
            path="/training-notes/:id"
            element={
              <RequireAuth role="coach">
                <TrainingNoteForm />
              </RequireAuth>
            }
          />

          <Route
            path="/profile"
            element={
              <RequireAuth>
                <Profile />
              </RequireAuth>
            }
          />

          <Route
            path="/coach/bookings"
            element={
              <RequireAuth role="coach">
                <CoachBookings />
              </RequireAuth>
            }
          />

          <Route
            path="/coach/time-slots"
            element={
              <RequireAuth role="coach">
                <CoachTimeSlots />
              </RequireAuth>
            }
          />

          <Route
            path="/coach/members"
            element={
              <RequireAuth role="coach">
                <CoachMembers />
              </RequireAuth>
            }
          />

          <Route
            path="/admin/dashboard"
            element={
              <RequireAuth role="admin">
                <AdminDashboard />
              </RequireAuth>
            }
          />

          <Route
            path="/admin/coaches"
            element={
              <RequireAuth role="admin">
                <AdminCoaches />
              </RequireAuth>
            }
          />

          <Route
            path="/admin/bookings"
            element={
              <RequireAuth role="admin">
                <AdminBookings />
              </RequireAuth>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
