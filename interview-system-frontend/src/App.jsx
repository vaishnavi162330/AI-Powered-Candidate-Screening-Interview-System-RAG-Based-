import { useState } from "react";
import Shell from "./components/Shell";
import ErrorBanner from "./components/ErrorBanner";
import LandingScreen from "./screens/LandingScreen";
import InterviewScreen from "./screens/InterviewScreen";
import ReportScreen from "./screens/ReportScreen";

export default function App() {
  const [stage, setStage] = useState("landing"); // landing | interview | report
  const [interviewCtx, setInterviewCtx] = useState(null); // { resumeId, role }
  const [sessionId, setSessionId] = useState(null);
  const [error, setError] = useState("");

  const handleReady = ({ resumeId, role }) => {
    setInterviewCtx({ resumeId, role });
    setStage("interview");
  };

  const handleComplete = (sid) => {
    setSessionId(sid);
    setStage("report");
  };

  const handleRestart = () => {
    setInterviewCtx(null);
    setSessionId(null);
    setError("");
    setStage("landing");
  };

  const handleError = (msg) => {
    setError(msg);
    setTimeout(() => setError(""), 6000);
  };

  return (
    <Shell>
      <ErrorBanner message={error} onDismiss={() => setError("")} />
      {stage === "landing" && <LandingScreen onReady={handleReady} />}
      {stage === "interview" && interviewCtx && (
        <InterviewScreen
          resumeId={interviewCtx.resumeId}
          role={interviewCtx.role}
          onComplete={handleComplete}
          onError={handleError}
        />
      )}
      {stage === "report" && sessionId && <ReportScreen sessionId={sessionId} onRestart={handleRestart} />}
    </Shell>
  );
}
