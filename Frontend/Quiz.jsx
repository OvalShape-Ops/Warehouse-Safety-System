import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Quiz = () => {
  const navigate = useNavigate();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [leaderboard, setLeaderboard] = useState([]);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'employee') {
      navigate('/login');
    } else {
      setCurrentUser(user);
    }
  }, [navigate]);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/api/leaderboard');
      const data = await response.json();
      setLeaderboard(data);
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
    }
  };

  const questions = [
    {
      question: "What should you do if you encounter a wet floor in the warehouse?",
      options: [
        "Walk over it carefully",
        "Place yellow cones around the area",
        "Ignore it and continue working",
        "Report it only if someone slips"
      ],
      correct: 1
    },
    {
      question: "When you see a forklift operating nearby, what is the safest action?",
      options: [
        "Wave at the driver to get their attention",
        "Maintain a safe distance and avoid the area",
        "Walk behind the forklift",
        "Try to cross in front quickly"
      ],
      correct: 1
    },
    {
      question: "What should you do if you notice improperly stacked boxes that could fall?",
      options: [
        "Try to catch them if they start falling",
        "Report to your supervisor or manager immediately",
        "Move them yourself to a safer spot",
        "Leave them as they are"
      ],
      correct: 1
    },
    {
      question: "Which of the following is NOT a proper way to handle hazardous materials?",
      options: [
        "Wear appropriate PPE",
        "Read the safety data sheet",
        "Mix different chemicals together",
        "Store them in designated areas"
      ],
      correct: 2
    },
    {
      question: "What should you do before operating warehouse equipment?",
      options: [
        "Check for any defects or malfunctions",
        "Wear headphones to listen to music",
        "Skip the pre-operation checklist",
        "Operate at maximum speed"
      ],
      correct: 0
    },
    {
      question: "What is the correct way to lift heavy objects in the warehouse?",
      options: [
        "Bend at the waist and lift with your back",
        "Bend your knees and lift with your legs",
        "Twist your body while lifting",
        "Lift as quickly as possible"
      ],
      correct: 1
    },
    {
      question: "When should you wear safety goggles in the warehouse?",
      options: [
        "Only when cutting materials",
        "Only when your supervisor is watching",
        "Whenever there is a risk of eye injury",
        "Only during the first hour of your shift"
      ],
      correct: 2
    },
    {
      question: "What should you do if you hear the fire alarm in the warehouse?",
      options: [
        "Finish your current task first",
        "Immediately evacuate using the nearest exit",
        "Wait for someone to tell you what to do",
        "Continue working if you don't see fire"
      ],
      correct: 1
    },
    {
      question: "What is the proper way to store flammable materials?",
      options: [
        "Next to heat sources for easy access",
        "In designated fireproof cabinets away from ignition sources",
        "Anywhere that's convenient",
        "Near the main entrance"
      ],
      correct: 1
    },
    {
      question: "If you witness an accident in the warehouse, what should you do first?",
      options: [
        "Take photos for social media",
        "Ensure the area is safe, then provide help and report immediately",
        "Continue working to meet deadlines",
        "Wait until your break to report it"
      ],
      correct: 1
    }
  ];

  const handleAnswerSelect = (optionIndex) => {
    setSelectedAnswer(optionIndex);
  };

  const handleSubmit = () => {
    if (selectedAnswer === '') return;

    const isCorrect = parseInt(selectedAnswer) === questions[currentQuestion].correct;
    
    // Calculate the new score
    const newScore = isCorrect ? score + 1 : score;
    setScore(newScore);
    
    if (isCorrect) {
      setFeedback('Correct! Well done.');
    } else {
      setFeedback('Incorrect. The correct answer is: ' + questions[currentQuestion].options[questions[currentQuestion].correct]);
    }

    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer('');
        setFeedback('');
      } else {
        setShowResult(true);
        
        // Submit score to backend
        const user = JSON.parse(localStorage.getItem('user'));
        fetch('http://127.0.0.1:5000/api/quiz/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ user_id: user.user_id, score: newScore })
        })
        .then(response => response.json())
        .then(data => {
          console.log('Score submitted:', data);
          fetchLeaderboard(); // Refresh leaderboard after submission
        })
        .catch(err => console.error('Error submitting score:', err));
      }
    }, 2000);
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setSelectedAnswer('');
    setScore(0);
    setShowResult(false);
    setFeedback('');
    setShowLeaderboard(false);
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  if (showResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-2xl p-8 max-w-2xl w-full">
          {!showLeaderboard ? (
            <>
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Quiz Completed!</h2>
                <p className="text-3xl font-bold text-blue-600 mb-2">{score}/{questions.length}</p>
                <p className="text-sm text-gray-500">
                  {score === questions.length ? 'Perfect! Excellent safety knowledge.' :
                   score >= questions.length * 0.8 ? 'Great job! Good understanding of safety procedures.' :
                   score >= questions.length * 0.6 ? 'Good effort! Review safety guidelines for improvement.' :
                   'Please review warehouse safety procedures carefully.'}
                </p>
              </div>
              <div className="space-y-3">
                <button
                  onClick={() => setShowLeaderboard(true)}
                  className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center"
                >
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
                    <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd"/>
                  </svg>
                  View Leaderboard
                </button>
                <button
                  onClick={resetQuiz}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
                >
                  Take Quiz Again
                </button>
                <button
                  onClick={() => navigate('/demo')}
                  className="w-full bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
                >
                  Back to Demo
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="text-center mb-6">
                <div className="flex items-center justify-center mb-4">
                  <svg className="w-12 h-12 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                  </svg>
                  <h2 className="text-3xl font-bold text-gray-800 ml-3">Leaderboard</h2>
                </div>
                <p className="text-gray-600">Top performers in warehouse safety</p>
              </div>

              <div className="mb-6 max-h-96 overflow-y-auto">
                {leaderboard.length > 0 ? (
                  <div className="space-y-3">
                    {leaderboard.map((entry, index) => (
                      <div
                        key={index}
                        className={`flex items-center justify-between p-4 rounded-lg transition-all ${
                          currentUser && entry.name === currentUser.name
                            ? 'bg-blue-100 border-2 border-blue-500'
                            : index === 0
                            ? 'bg-yellow-50 border-2 border-yellow-400'
                            : index === 1
                            ? 'bg-gray-100 border-2 border-gray-400'
                            : index === 2
                            ? 'bg-orange-50 border-2 border-orange-400'
                            : 'bg-white border-2 border-gray-200'
                        }`}
                      >
                        <div className="flex items-center">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                            index === 0 ? 'bg-yellow-400 text-white' :
                            index === 1 ? 'bg-gray-400 text-white' :
                            index === 2 ? 'bg-orange-400 text-white' :
                            'bg-gray-200 text-gray-600'
                          }`}>
                            {index + 1}
                          </div>
                          <div className="ml-4">
                            <p className="font-semibold text-gray-800">
                              {entry.name}
                              {currentUser && entry.name === currentUser.name && (
                                <span className="ml-2 text-xs bg-blue-500 text-white px-2 py-1 rounded">You</span>
                              )}
                            </p>
                            {entry.timestamp && (
                              <p className="text-sm text-gray-500">
                                {formatDate(entry.timestamp)}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-blue-600">{entry.score}/{questions.length}</p>
                          <p className="text-xs text-gray-500">
                            {Math.round((entry.score / questions.length) * 100)}%
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-gray-500 py-8">No scores yet. Be the first!</p>
                )}
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => setShowLeaderboard(false)}
                  className="w-full bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
                >
                  Back to Results
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-2xl p-8">
          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <h1 className="text-3xl font-bold text-gray-800">Warehouse Safety Quiz</h1>
              <div className="text-sm text-gray-500">
                Question {currentQuestion + 1} of {questions.length}
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">
              {questions[currentQuestion].question}
            </h2>
            <div className="space-y-3">
              {questions[currentQuestion].options.map((option, index) => (
                <label
                  key={index}
                  className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                    selectedAnswer === index.toString()
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="answer"
                    value={index}
                    checked={selectedAnswer === index.toString()}
                    onChange={() => handleAnswerSelect(index.toString())}
                    className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-3 text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          </div>

          {feedback && (
            <div className={`mb-6 p-4 rounded-lg ${
              feedback.startsWith('Correct') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {feedback}
            </div>
          )}

          <div className="flex justify-between">
            <button
              onClick={() => navigate('/demo')}
              className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-lg transition duration-200"
            >
              Back to Demo
            </button>
            <button
              onClick={handleSubmit}
              disabled={selectedAnswer === ''}
              className={`px-6 py-3 font-semibold rounded-lg transition duration-200 ${
                selectedAnswer === ''
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {currentQuestion === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Quiz;