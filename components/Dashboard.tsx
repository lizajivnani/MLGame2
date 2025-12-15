import React, { useEffect, useState } from 'react';
import { User, SessionLog, Course } from '../types';
import { getUsers, sendIntervention } from '../services/storageService';
import { Button } from './Button';
import { LogOut, User as UserIcon, Send, BarChart2, AlertCircle, History, X, Lightbulb, Eye, BookOpen, Dna, Activity, Clock } from 'lucide-react';
import { QUESTION_BANK } from '../constants';

interface DashboardProps {
  onLogout: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onLogout }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<User | null>(null);
  const [interventionText, setInterventionText] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedLog, setSelectedLog] = useState<SessionLog | null>(null);

  useEffect(() => {
    const sync = () => {
        setUsers(getUsers().filter(u => u.role === 'STUDENT'));
    };
    sync();

    const handler = (e: StorageEvent) => {
        if (e.key === 'oasus_users') {
            sync();
        }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  const handleStudentClick = (student: User) => {
      setSelectedStudent(student);
      setSelectedLog(null); // Reset log view when changing student
  };

  const handlePushIntervention = () => {
      if (selectedStudent && interventionText.trim()) {
          sendIntervention(selectedStudent.username, interventionText.trim());
          setShowModal(false);
          setInterventionText('');
          // Refresh
          setUsers(getUsers().filter(u => u.role === 'STUDENT'));
          alert(`Intervention sent to ${selectedStudent.username}`);
      }
  };

  // --- Class Trends Calculation (Course Specific Accuracy) ---
  const calculateClassAvg = (coursePrefix: string) => {
      if (users.length === 0) return 0;
      let totalAttempts = 0;
      let totalCorrect = 0;
      
      users.forEach(u => {
          if (coursePrefix === 'BIOS 201') {
              totalAttempts += u.stats.bios201Attempts;
              totalCorrect += u.stats.bios201Correct;
          } else {
              totalAttempts += u.stats.bios344Attempts;
              totalCorrect += u.stats.bios344Correct;
          }
      });
      
      if (totalAttempts === 0) return 0;
      return Math.round((totalCorrect / totalAttempts) * 100);
  };

  const bios201Avg = calculateClassAvg('BIOS 201');
  const bios344Avg = calculateClassAvg('BIOS 344');

  // --- GLOBAL CLASS STATS (Aggregated) ---
  const calculateGlobalStats = () => {
    let totalErrors = 0;
    let totalClicks = 0;
    let totalTime = 0;
    let totalSessions = 0;

    users.forEach(u => {
        u.sessionHistory.forEach(log => {
            // Aggregate Error Rate (Standard Mode heavily relies on clicks)
            if (log.totalClicks > 0) {
                totalErrors += log.errors;
                totalClicks += log.totalClicks;
            }

            // Aggregate Response Time
            if (log.avgResponseTime) {
                totalTime += log.avgResponseTime;
                totalSessions++;
            }
        });
    });

    const errorRateVal = totalClicks > 0 ? (totalErrors / totalClicks) * 100 : null;
    const avgTimeVal = totalSessions > 0 ? totalTime / totalSessions : null;

    return {
        errorRate: errorRateVal !== null ? errorRateVal.toFixed(1) : "No Data",
        avgTime: avgTimeVal !== null ? avgTimeVal.toFixed(1) : "No Data",
        rawErrorRate: errorRateVal || 0,
        rawAvgTime: avgTimeVal || 0
    };
  };

  const globalStats = calculateGlobalStats();

  // Color Helpers
  const getErrorColor = (rate: number) => {
      if (rate < 20) return "text-green-600 border-green-500 bg-green-50";
      if (rate < 40) return "text-yellow-600 border-yellow-500 bg-yellow-50";
      return "text-red-600 border-red-500 bg-red-50";
  };

  const getTimeColor = (time: number) => {
      if (time < 5) return "text-green-600 border-green-500 bg-green-50";
      if (time < 10) return "text-yellow-600 border-yellow-500 bg-yellow-50";
      return "text-red-600 border-red-500 bg-red-50";
  };

  // --- Granular Student Stats Helper ---
  const calculateStudentStats = (student: User) => {
    const stats = {
        [Course.BIOS201]: { totalTime: 0, totalSessions: 0, totalErrors: 0, totalClicks: 0 },
        [Course.BIOS344]: { totalTime: 0, totalSessions: 0, totalErrors: 0, totalClicks: 0 }
    };

    student.sessionHistory.forEach(log => {
        let course: Course | null = null;
        
        // 1. Try explicit course field
        if (log.course) {
            course = log.course;
        } 
        // 2. Infer from game name (Legacy fallback)
        else if (log.game === "Pathway Builder") {
            course = Course.BIOS201;
        } else if (log.game === "Gene Mapper") {
            course = Course.BIOS344;
        } else if (log.game === "Bio-Lexicon") {
            // Check category against known banks if course is missing
            if (QUESTION_BANK[Course.BIOS201]?.[log.category]) {
                course = Course.BIOS201;
            } else if (QUESTION_BANK[Course.BIOS344]?.[log.category]) {
                course = Course.BIOS344;
            }
        }

        if (course && stats[course]) {
            // Avg Time Accumulation
            if (log.avgResponseTime) {
                stats[course].totalTime += log.avgResponseTime;
                stats[course].totalSessions++;
            }

            // Error Rate Accumulation
            if (log.totalClicks !== undefined) {
                 stats[course].totalClicks += log.totalClicks;
                 stats[course].totalErrors += log.errors;
            }
        }
    });

    const formatStats = (c: Course) => {
        const s = stats[c];
        const avgTime = s.totalSessions > 0 ? (s.totalTime / s.totalSessions).toFixed(1) : "N/A";
        // Avoid division by zero
        const errorRate = s.totalClicks > 0 
            ? ((s.totalErrors / s.totalClicks) * 100).toFixed(1) 
            : "N/A"; 
        return { avgTime, errorRate };
    };

    return {
        [Course.BIOS201]: formatStats(Course.BIOS201),
        [Course.BIOS344]: formatStats(Course.BIOS344)
    };
  };

  const studentStats = selectedStudent ? calculateStudentStats(selectedStudent) : null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center z-10 relative">
          <div>
              <h1 className="text-2xl font-bold text-rice-blue">Tutor Portal</h1>
              <p className="text-gray-500 text-sm">OASUS Bio-Hub Administration</p>
          </div>
          <Button variant="secondary" onClick={onLogout}><LogOut size={16}/> Logout</Button>
      </header>

      {/* GLOBAL CLASS PERFORMANCE TRENDS (Big Picture) */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm z-0">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Class Performance Trends (All Students)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Global Error Rate Card */}
              <div className={`p-4 rounded-lg border-l-4 flex items-center justify-between shadow-sm ${globalStats.errorRate !== "No Data" ? getErrorColor(globalStats.rawErrorRate) : "bg-gray-100 border-gray-300 text-gray-500"}`}>
                  <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-white/50">
                          <Activity size={20}/>
                      </div>
                      <div>
                          <p className="text-xs font-bold uppercase opacity-80">Overall Error Rate</p>
                          <p className="text-2xl font-bold">{globalStats.errorRate === "No Data" ? "No Data" : `${globalStats.errorRate}%`}</p>
                      </div>
                  </div>
                  <div className="text-xs font-medium px-2 py-1 rounded bg-white/50">
                      Target: &lt; 20%
                  </div>
              </div>

              {/* Global Avg Time Card */}
              <div className={`p-4 rounded-lg border-l-4 flex items-center justify-between shadow-sm ${globalStats.avgTime !== "No Data" ? getTimeColor(globalStats.rawAvgTime) : "bg-gray-100 border-gray-300 text-gray-500"}`}>
                  <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-white/50">
                          <Clock size={20}/>
                      </div>
                      <div>
                          <p className="text-xs font-bold uppercase opacity-80">Avg Response Time</p>
                          <p className="text-2xl font-bold">{globalStats.avgTime === "No Data" ? "No Data" : `${globalStats.avgTime}s`}</p>
                      </div>
                  </div>
                  <div className="text-xs font-medium px-2 py-1 rounded bg-white/50">
                      Target: &lt; 5s
                  </div>
              </div>
          </div>
      </div>

      <div className="flex-grow flex overflow-hidden">
          {/* Left Column: Student Roster */}
          <aside className="w-1/3 md:w-1/4 bg-white border-r border-gray-200 overflow-y-auto">
              <div className="p-4 border-b bg-gray-50">
                  <h2 className="font-bold text-gray-700 flex items-center gap-2">
                      <UserIcon size={18}/> Student Roster
                  </h2>
              </div>
              <ul className="divide-y divide-gray-100">
                  {users.map(u => (
                      <li 
                        key={u.username}
                        onClick={() => handleStudentClick(u)}
                        className={`p-4 cursor-pointer hover:bg-blue-50 transition flex justify-between items-center ${selectedStudent?.username === u.username ? 'bg-blue-50 border-l-4 border-rice-blue' : ''}`}
                      >
                          <span className="font-medium text-gray-800">{u.username}</span>
                          {u.interventionMessage && <span className="w-2 h-2 bg-red-500 rounded-full" title="Pending Intervention"></span>}
                      </li>
                  ))}
                  {users.length === 0 && <li className="p-4 text-gray-400 italic">No students found.</li>}
              </ul>
          </aside>

          {/* Right Column: Analytics & Actions */}
          <main className="flex-1 p-8 overflow-y-auto">
              {/* Detailed Course Breakdown Charts */}
              <section className="mb-8">
                  <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2"><BarChart2 /> Course Accuracy Breakdown</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* BIOS 201 Chart */}
                      <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
                          <h3 className="text-sm font-bold text-gray-500 uppercase mb-2">BIOS 201 Avg Accuracy</h3>
                          <div className="flex items-end gap-2 h-32">
                              <div className="w-full bg-gray-100 rounded-t-lg relative h-full">
                                  <div 
                                    className="absolute bottom-0 w-full bg-rice-blue rounded-t-lg transition-all duration-500 flex items-end justify-center text-white font-bold text-sm pb-2"
                                    style={{ height: `${bios201Avg}%` }}
                                  >
                                      {bios201Avg}%
                                  </div>
                              </div>
                          </div>
                      </div>

                      {/* BIOS 344 Chart */}
                      <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
                          <h3 className="text-sm font-bold text-gray-500 uppercase mb-2">BIOS 344 Avg Accuracy</h3>
                          <div className="flex items-end gap-2 h-32">
                              <div className="w-full bg-gray-100 rounded-t-lg relative h-full">
                                  <div 
                                    className="absolute bottom-0 w-full bg-green-600 rounded-t-lg transition-all duration-500 flex items-end justify-center text-white font-bold text-sm pb-2"
                                    style={{ height: `${bios344Avg}%` }}
                                  >
                                      {bios344Avg}%
                                  </div>
                              </div>
                          </div>
                      </div>
                  </div>
              </section>

              {/* Selected Student Details */}
              {selectedStudent && studentStats ? (
                  <section className="animate-fadeIn">
                      <div className="flex justify-between items-center mb-4">
                          <h2 className="text-xl font-bold text-gray-800">{selectedStudent.username} Analytics</h2>
                          {selectedStudent.interventionMessage && (
                              <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold border border-red-200">
                                  Intervention Pending
                              </span>
                          )}
                      </div>

                      <div className="bg-white p-6 rounded-xl shadow border border-gray-200 mb-8">
                          <h3 className="font-bold text-gray-700 mb-4">Student Performance Breakdown</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* BIOS 201 Card */}
                              <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                                   <div className="flex items-center gap-2 mb-3">
                                       <div className="bg-rice-blue text-white p-1.5 rounded-lg shadow-sm">
                                           <BookOpen size={18} />
                                       </div>
                                       <h4 className="font-bold text-rice-blue">BIOS 201</h4>
                                   </div>
                                   <div className="flex justify-between items-center mt-2 bg-white/60 p-3 rounded-lg">
                                       <div>
                                           <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Error Rate</p>
                                           <p className={`text-xl font-bold ${studentStats[Course.BIOS201].errorRate !== "N/A" && parseFloat(studentStats[Course.BIOS201].errorRate) > 20 ? 'text-red-500' : 'text-gray-800'}`}>
                                               {studentStats[Course.BIOS201].errorRate}%
                                           </p>
                                       </div>
                                       <div className="text-right">
                                           <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Avg Time</p>
                                           <p className="text-xl font-bold text-gray-800">{studentStats[Course.BIOS201].avgTime}s</p>
                                       </div>
                                   </div>
                              </div>

                              {/* BIOS 344 Card */}
                              <div className="bg-green-50 rounded-lg p-4 border border-green-100">
                                   <div className="flex items-center gap-2 mb-3">
                                       <div className="bg-green-600 text-white p-1.5 rounded-lg shadow-sm">
                                           <Dna size={18} />
                                       </div>
                                       <h4 className="font-bold text-green-700">BIOS 344</h4>
                                   </div>
                                   <div className="flex justify-between items-center mt-2 bg-white/60 p-3 rounded-lg">
                                       <div>
                                           <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Error Rate</p>
                                           <p className={`text-xl font-bold ${studentStats[Course.BIOS344].errorRate !== "N/A" && parseFloat(studentStats[Course.BIOS344].errorRate) > 20 ? 'text-red-500' : 'text-gray-800'}`}>
                                               {studentStats[Course.BIOS344].errorRate}%
                                           </p>
                                       </div>
                                       <div className="text-right">
                                           <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Avg Time</p>
                                           <p className="text-xl font-bold text-gray-800">{studentStats[Course.BIOS344].avgTime}s</p>
                                       </div>
                                   </div>
                              </div>
                          </div>
                      </div>

                      {/* Intervention Action */}
                      <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 mb-8">
                          <h3 className="font-bold text-rice-blue mb-2">Intervention Actions</h3>
                          <p className="text-gray-600 mb-4 text-sm">Send a priority message to {selectedStudent.username} to guide their study focus.</p>
                          <Button onClick={() => setShowModal(true)}>
                              <Send size={16}/> Push Intervention
                          </Button>
                      </div>

                      {/* Recent Session History */}
                      <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
                           <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                               <History size={18}/> Recent Session History
                           </h3>
                           
                           {selectedStudent.sessionHistory && selectedStudent.sessionHistory.length > 0 ? (
                               <div className="space-y-4">
                                   {selectedStudent.sessionHistory.slice(0, 5).map(log => (
                                       <div key={log.id} className="border rounded-lg p-3 hover:bg-gray-50">
                                           <div className="flex justify-between items-start mb-2 cursor-pointer" onClick={() => setSelectedLog(selectedLog?.id === log.id ? null : log)}>
                                                <div>
                                                    <div className="font-bold text-sm text-gray-800">{log.game}</div>
                                                    <div className="text-xs text-gray-500">{log.category} • {log.level}</div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-xs text-gray-400">{log.date}</div>
                                                    {log.game === "Bio-Lexicon" ? (
                                                        <div className="flex justify-end gap-2 mt-1">
                                                            {log.didRevealAll && <span className="text-xs font-bold text-red-500 bg-red-50 px-1 rounded">Revealed</span>}
                                                            {log.hintsUsed !== undefined && log.hintsUsed > 0 && (
                                                                <span className="text-xs text-yellow-600 bg-yellow-50 px-1 rounded flex items-center"><Lightbulb size={10}/> {log.hintsUsed}</span>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <div className={`text-xs font-bold mt-1 ${log.errors > 0 ? 'text-red-500' : 'text-green-500'}`}>
                                                            {log.errors} Errors
                                                        </div>
                                                    )}
                                                </div>
                                           </div>
                                           
                                           {/* Expanded Details */}
                                           {selectedLog?.id === log.id && (
                                               <div className="mt-3 pt-3 border-t border-gray-100 space-y-2">
                                                    {/* NEW METRICS DISPLAY */}
                                                    <div className="flex gap-4 mb-2">
                                                        <div className="bg-gray-50 p-2 rounded border text-xs flex-1">
                                                            <span className="text-gray-500 block">Duration</span>
                                                            <span className="font-bold text-rice-blue">{log.totalDuration ? `${log.totalDuration}s` : 'N/A'}</span>
                                                        </div>
                                                        <div className="bg-gray-50 p-2 rounded border text-xs flex-1">
                                                            <span className="text-gray-500 block">Avg Response</span>
                                                            <span className="font-bold text-rice-blue">{log.avgResponseTime ? `${log.avgResponseTime}s` : 'N/A'}</span>
                                                        </div>
                                                    </div>

                                                    {log.game === "Bio-Lexicon" && (
                                                        <div className="mb-2 p-2 bg-blue-50 rounded text-xs">
                                                            <div className="flex items-center gap-2"><Lightbulb size={12}/> Hints: {log.hintsUsed || 0}</div>
                                                            <div className="flex items-center gap-2"><Eye size={12}/> Revealed: {log.didRevealAll ? 'Yes' : 'No'}</div>
                                                        </div>
                                                    )}
                                                    
                                                    {log.details && log.details.length > 0 ? log.details.map((step, idx) => (
                                                        <div key={idx} className={`p-2 rounded text-xs flex justify-between ${step.correct ? 'bg-green-50' : 'bg-red-50'}`}>
                                                            <span>{step.step}</span>
                                                            {!step.correct && (
                                                                <span className="font-bold text-red-600">
                                                                    Choice: {step.userChoice} | Correct: {step.expected}
                                                                </span>
                                                            )}
                                                            {step.correct && (
                                                                <span className="font-bold text-green-600">✅ {step.userChoice}</span>
                                                            )}
                                                        </div>
                                                    )) : (
                                                        <div className="text-xs text-gray-400 italic">
                                                            {log.game === "Bio-Lexicon" ? "No step details for crossword." : "No detailed steps."}
                                                        </div>
                                                    )}
                                               </div>
                                           )}
                                       </div>
                                   ))}
                               </div>
                           ) : (
                               <div className="text-gray-400 italic text-sm">No recent sessions recorded.</div>
                           )}
                      </div>
                  </section>
              ) : (
                  <div className="h-64 flex items-center justify-center text-gray-400 bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl">
                      Select a student from the roster to view details.
                  </div>
              )}
          </main>
      </div>

      {/* Intervention Modal */}
      {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded-xl shadow-xl max-w-md w-full">
                  <h3 className="text-lg font-bold text-rice-blue mb-4">Send Intervention to {selectedStudent?.username}</h3>
                  <textarea
                      className="w-full p-3 border border-gray-300 rounded-lg h-32 mb-4 focus:ring-2 focus:ring-rice-blue outline-none"
                      placeholder="e.g., Focus on Glycolysis steps..."
                      value={interventionText}
                      onChange={(e) => setInterventionText(e.target.value)}
                  ></textarea>
                  <div className="flex gap-2 justify-end">
                      <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
                      <Button onClick={handlePushIntervention}>Send Message</Button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};