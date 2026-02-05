import React, { useState } from 'react';
import './App.css';
import quizData from './data/phrasal-verbs-data.json';
import writingData from './data/writing-data.json';
import grammarTenses from './data/grammar-tenses.json';
import grammarModals from './data/grammar-modals.json';
import grammarConditionals from './data/grammar-conditionals.json';
import grammarPassive from './data/grammar-passive.json';
import grammarReportedSpeech from './data/grammar-reported-speech.json';
import grammarMixed from './data/grammar-mixed.json';
import useOfEnglish from './data/use-of-english.json';

function App() {
  const [currentPage, setCurrentPage] = useState('menu'); // 'menu', 'phrasal-verbs', 'writing'
  const [currentTask, setCurrentTask] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [matchingAnswers, setMatchingAnswers] = useState({});

  const selectTask = (taskId) => {
    let task;
    if (typeof taskId === 'string' && taskId.startsWith('writing-')) {
      const exerciseId = parseInt(taskId.replace('writing-', ''));
      task = writingData.exercises.find(e => e.id === exerciseId);
      task.isWriting = true;
    } else if (typeof taskId === 'string' && taskId.startsWith('grammar-tenses-')) {
      const exerciseId = parseInt(taskId.replace('grammar-tenses-', ''));
      task = grammarTenses.exercises.find(e => e.id === exerciseId);
      task.isWriting = true;
    } else if (typeof taskId === 'string' && taskId.startsWith('grammar-modals-')) {
      const exerciseId = parseInt(taskId.replace('grammar-modals-', ''));
      task = grammarModals.exercises.find(e => e.id === exerciseId);
      task.isWriting = true;
    } else if (typeof taskId === 'string' && taskId.startsWith('grammar-conditionals-')) {
      const exerciseId = parseInt(taskId.replace('grammar-conditionals-', ''));
      task = grammarConditionals.exercises.find(e => e.id === exerciseId);
      task.isWriting = true;
    } else if (typeof taskId === 'string' && taskId.startsWith('grammar-passive-')) {
      const exerciseId = parseInt(taskId.replace('grammar-passive-', ''));
      task = grammarPassive.exercises.find(e => e.id === exerciseId);
      task.isWriting = true;
    } else if (typeof taskId === 'string' && taskId.startsWith('grammar-reported-')) {
      const exerciseId = parseInt(taskId.replace('grammar-reported-', ''));
      task = grammarReportedSpeech.exercises.find(e => e.id === exerciseId);
      task.isWriting = true;
    } else if (typeof taskId === 'string' && taskId.startsWith('grammar-mixed-')) {
      const exerciseId = parseInt(taskId.replace('grammar-mixed-', ''));
      task = grammarMixed.exercises.find(e => e.id === exerciseId);
      task.isWriting = true;
    } else if (typeof taskId === 'string' && taskId.startsWith('use-of-english-')) {
      const exerciseId = parseInt(taskId.replace('use-of-english-', ''));
      task = useOfEnglish.exercises.find(e => e.id === exerciseId);
      task.isWriting = true;
    } else {
      task = quizData.tasks.find(t => t.id === taskId);
    }
    setCurrentTask(task);
    setCurrentQuestion(0);
    setScore(0);
    setUserAnswer('');
    setShowResult(false);
    setFeedback('');
    setMatchingAnswers({});
  };

  const checkAnswer = () => {
    const question = currentTask.questions[currentQuestion];
    let isCorrect = false;

    if (currentTask.isWriting) {
      if (question.options) {
        isCorrect = userAnswer === question.answer;
      } else {
        isCorrect = userAnswer.toLowerCase().trim() === question.answer.toLowerCase();
      }
    } else if (currentTask.type === 'multiple_choice' || currentTask.type === 'scenario') {
      isCorrect = userAnswer === question.correct;
    } else if (currentTask.type === 'fill_blank') {
      isCorrect = userAnswer.toLowerCase().trim() === question.correct.toLowerCase();
    } else if (currentTask.type === 'true_false') {
      isCorrect = userAnswer === question.correct.toString();
    } else if (currentTask.type === 'matching') {
      const correctMatches = currentTask.questions.length;
      let correctCount = 0;
      
      currentTask.questions.forEach(q => {
        if (matchingAnswers[q.phrasal_verb] === q.meaning) {
          correctCount++;
        }
      });
      
      isCorrect = correctCount === correctMatches;
    } else if (currentTask.type === 'mixed_review') {
      if (question.type === 'multiple_choice') {
        isCorrect = userAnswer === question.correct;
      } else if (question.type === 'fill_blank') {
        isCorrect = userAnswer.toLowerCase().trim() === question.correct.toLowerCase();
      }
    }

    if (isCorrect) {
      setScore(score + 1);
      setFeedback('Correct! ✅');
    } else {
      if (currentTask.type === 'true_false' && question.explanation) {
        setFeedback(`Incorrect ❌. ${question.explanation}`);
      } else {
        const correctAnswer = currentTask.isWriting ? question.answer : question.correct;
        setFeedback(`Incorrect ❌. The correct answer is: ${correctAnswer}`);
      }
    }

    setShowResult(true);
  };

  const nextQuestion = () => {
    if (currentQuestion < currentTask.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setUserAnswer('');
      setShowResult(false);
      setFeedback('');
      setMatchingAnswers({});
    } else {
      alert(`Task completed! Your score: ${score}/${currentTask.questions.length}`);
      setCurrentTask(null);
    }
  };

  const renderQuestion = () => {
    const question = currentTask.questions[currentQuestion];

    // Use of English - Multiple Choice Cloze
    if (currentTask.type === 'multiple_choice_cloze') {
      return (
        <div className="question-container">
          <p className="instruction" style={{fontStyle: 'italic', marginBottom: '20px'}}>{currentTask.instruction}</p>
          <div className="text-passage" style={{whiteSpace: 'pre-line', marginBottom: '30px', lineHeight: '1.8'}}>
            {currentTask.text}
          </div>
          <div className="question" style={{marginBottom: '15px'}}>
            <strong>Question {question.number}:</strong>
          </div>
          <div className="options">
            {question.options.map((option, index) => (
              <label key={index} className="option">
                <input
                  type="radio"
                  name="answer"
                  value={option}
                  checked={userAnswer === option}
                  onChange={(e) => setUserAnswer(e.target.value)}
                />
                {option}
              </label>
            ))}
          </div>
        </div>
      );
    }

    // Use of English - Open Cloze
    if (currentTask.type === 'open_cloze') {
      return (
        <div className="question-container">
          <p className="instruction" style={{fontStyle: 'italic', marginBottom: '20px'}}>{currentTask.instruction}</p>
          <div className="text-passage" style={{whiteSpace: 'pre-line', marginBottom: '30px', lineHeight: '1.8'}}>
            {currentTask.text}
          </div>
          <div className="question" style={{marginBottom: '15px'}}>
            <strong>Question {question.number}:</strong> Fill in gap {question.number}
          </div>
          <input
            type="text"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            placeholder="Enter one word"
            className="text-input"
          />
        </div>
      );
    }

    // Use of English - Word Formation
    if (currentTask.type === 'word_formation') {
      return (
        <div className="question-container">
          <p className="instruction" style={{fontStyle: 'italic', marginBottom: '20px'}}>{currentTask.instruction}</p>
          <div className="question" style={{marginBottom: '15px'}}>
            <strong>Question {question.number}:</strong>
          </div>
          <p className="question">{question.sentence}</p>
          <p style={{marginTop: '10px', color: '#666'}}><strong>Word to use:</strong> {question.word}</p>
          <input
            type="text"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            placeholder="Enter the correct form"
            className="text-input"
          />
        </div>
      );
    }

    // Use of English - Key Word Transformation
    if (currentTask.type === 'key_word_transformation') {
      return (
        <div className="question-container">
          <p className="instruction" style={{fontStyle: 'italic', marginBottom: '20px'}}>{currentTask.instruction}</p>
          <div className="question" style={{marginBottom: '15px'}}>
            <strong>Question {question.number}:</strong>
          </div>
          <p className="question">{question.sentence1}</p>
          <p style={{marginTop: '15px', marginBottom: '15px'}}><strong>Key word:</strong> <span style={{color: '#667eea', fontSize: '1.2em'}}>{question.keyword}</span></p>
          <p className="question">{question.sentence2}</p>
          <input
            type="text"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            placeholder="Complete the sentence (2-5 words)"
            className="text-input"
            style={{marginTop: '15px'}}
          />
        </div>
      );
    }

    if (currentTask.isWriting) {
      if (question.options) {
        return (
          <div className="question-container">
            <p className="question">{question.question}</p>
            <div className="options">
              {question.options.map((option, index) => (
                <label key={index} className="option">
                  <input
                    type="radio"
                    name="answer"
                    value={option}
                    checked={userAnswer === option}
                    onChange={(e) => setUserAnswer(e.target.value)}
                  />
                  {option}
                </label>
              ))}
            </div>
          </div>
        );
      } else {
        return (
          <div className="question-container">
            <p className="question">{question.question}</p>
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Enter your answer"
              className="text-input"
            />
          </div>
        );
      }
    }

    if (currentTask.type === 'multiple_choice' || currentTask.type === 'scenario') {
      return (
        <div className="question-container">
          {currentTask.type === 'scenario' && (
            <div className="scenario">
              <strong>Situation:</strong> {question.scenario}
            </div>
          )}
          <p className="question">{question.sentence}</p>
          <div className="options">
            {question.options.map((option, index) => (
              <label key={index} className="option">
                <input
                  type="radio"
                  name="answer"
                  value={option}
                  checked={userAnswer === option}
                  onChange={(e) => setUserAnswer(e.target.value)}
                />
                {option}
              </label>
            ))}
          </div>
        </div>
      );
    }

    if (currentTask.type === 'fill_blank') {
      return (
        <div className="question-container">
          <p className="question">{question.sentence}</p>
          <input
            type="text"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            placeholder="Enter the phrasal verb"
            className="text-input"
          />
        </div>
      );
    }

    if (currentTask.type === 'true_false') {
      return (
        <div className="question-container">
          <p className="question">{question.sentence}</p>
          <div className="options">
            <label className="option">
              <input
                type="radio"
                name="answer"
                value="true"
                checked={userAnswer === 'true'}
                onChange={(e) => setUserAnswer(e.target.value)}
              />
              True
            </label>
            <label className="option">
              <input
                type="radio"
                name="answer"
                value="false"
                checked={userAnswer === 'false'}
                onChange={(e) => setUserAnswer(e.target.value)}
              />
              False
            </label>
          </div>
        </div>
      );
    }

    if (currentTask.type === 'matching') {
      return (
        <div className="question-container">
          <p className="question">Match each phrasal verb with its meaning:</p>
          <div className="matching-container">
            {currentTask.questions.map((q, index) => (
              <div key={index} className="matching-item">
                <span className="phrasal-verb">{q.phrasal_verb}</span>
                <select
                  value={matchingAnswers[q.phrasal_verb] || ''}
                  onChange={(e) => setMatchingAnswers({
                    ...matchingAnswers,
                    [q.phrasal_verb]: e.target.value
                  })}
                  className="matching-select"
                >
                  <option value="">Select meaning...</option>
                  {currentTask.questions.map((option, optIndex) => (
                    <option key={optIndex} value={option.meaning}>
                      {option.meaning}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (currentTask.type === 'mixed_review') {
      if (question.type === 'multiple_choice') {
        return (
          <div className="question-container">
            <p className="question">{question.sentence}</p>
            <div className="options">
              {question.options.map((option, index) => (
                <label key={index} className="option">
                  <input
                    type="radio"
                    name="answer"
                    value={option}
                    checked={userAnswer === option}
                    onChange={(e) => setUserAnswer(e.target.value)}
                  />
                  {option}
                </label>
              ))}
            </div>
          </div>
        );
      } else if (question.type === 'fill_blank') {
        return (
          <div className="question-container">
            <p className="question">{question.sentence}</p>
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Enter the phrasal verb"
              className="text-input"
            />
          </div>
        );
      }
    }
  };

  // Main Menu Page
  if (!currentTask && currentPage === 'menu') {
    return (
      <div className="App">
        <header className="App-header">
          <h1>English Learning Hub</h1>
          <p>Choose a category to start practicing:</p>
          <div className="category-grid">
            <button
              onClick={() => setCurrentPage('phrasal-verbs')}
              className="category-button"
            >
              <strong>Phrasal Verbs</strong>
              <br />
              <small>10 different task types</small>
            </button>
            <button
              onClick={() => setCurrentPage('writing')}
              className="category-button"
            >
              <strong>Writing Exercises</strong>
              <br />
              <small>B2/C1 Vocabulary</small>
            </button>
            <button
              onClick={() => setCurrentPage('grammar')}
              className="category-button"
            >
              <strong>Grammar</strong>
              <br />
              <small>B2 Essential Grammar</small>
            </button>
            <button
              onClick={() => setCurrentPage('use-of-english')}
              className="category-button"
            >
              <strong>Use of English</strong>
              <br />
              <small>Cambridge B2 First</small>
            </button>
          </div>
        </header>
      </div>
    );
  }

  // Phrasal Verbs Page
  if (!currentTask && currentPage === 'phrasal-verbs') {
    return (
      <div className="App">
        <header className="App-header">
          <button onClick={() => setCurrentPage('menu')} className="back-button">
            ← Back to Menu
          </button>
          <h1>Phrasal Verbs Quiz</h1>
          <p>Choose a task to practice phrasal verbs:</p>
          <div className="task-grid">
            {quizData.tasks.map((task) => (
              <button
                key={task.id}
                onClick={() => selectTask(task.id)}
                className="task-button"
              >
                <strong>Task {task.id}</strong>
                <br />
                {task.title}
                <br />
                <small>({task.type.replace('_', ' ')})</small>
              </button>
            ))}
          </div>
        </header>
      </div>
    );
  }

  // Grammar Page
  if (!currentTask && currentPage === 'grammar') {
    return (
      <div className="App">
        <header className="App-header">
          <button onClick={() => setCurrentPage('menu')} className="back-button">
            ← Back to Menu
          </button>
          <h1>B2 Grammar Exercises</h1>
          <p>Choose a grammar topic to practice:</p>
          
          <h2 style={{marginTop: '40px', fontSize: '1.5rem'}}>Verb Tenses & Aspect</h2>
          <div className="task-grid">
            {grammarTenses.exercises.map((exercise) => (
              <button
                key={`grammar-tenses-${exercise.id}`}
                onClick={() => selectTask(`grammar-tenses-${exercise.id}`)}
                className="task-button"
              >
                <strong>Exercise {exercise.id}</strong>
                <br />
                {exercise.title}
              </button>
            ))}
          </div>

          <h2 style={{marginTop: '40px', fontSize: '1.5rem'}}>Modals & Semi-Modals</h2>
          <div className="task-grid">
            {grammarModals.exercises.map((exercise) => (
              <button
                key={`grammar-modals-${exercise.id}`}
                onClick={() => selectTask(`grammar-modals-${exercise.id}`)}
                className="task-button"
              >
                <strong>Exercise {exercise.id}</strong>
                <br />
                {exercise.title}
              </button>
            ))}
          </div>

          <h2 style={{marginTop: '40px', fontSize: '1.5rem'}}>Conditionals & Wishes</h2>
          <div className="task-grid">
            {grammarConditionals.exercises.map((exercise) => (
              <button
                key={`grammar-conditionals-${exercise.id}`}
                onClick={() => selectTask(`grammar-conditionals-${exercise.id}`)}
                className="task-button"
              >
                <strong>Exercise {exercise.id}</strong>
                <br />
                {exercise.title}
              </button>
            ))}
          </div>

          <h2 style={{marginTop: '40px', fontSize: '1.5rem'}}>Passive Voice</h2>
          <div className="task-grid">
            {grammarPassive.exercises.map((exercise) => (
              <button
                key={`grammar-passive-${exercise.id}`}
                onClick={() => selectTask(`grammar-passive-${exercise.id}`)}
                className="task-button"
              >
                <strong>Exercise {exercise.id}</strong>
                <br />
                {exercise.title}
              </button>
            ))}
          </div>

          <h2 style={{marginTop: '40px', fontSize: '1.5rem'}}>Reported Speech</h2>
          <div className="task-grid">
            {grammarReportedSpeech.exercises.map((exercise) => (
              <button
                key={`grammar-reported-${exercise.id}`}
                onClick={() => selectTask(`grammar-reported-${exercise.id}`)}
                className="task-button"
              >
                <strong>Exercise {exercise.id}</strong>
                <br />
                {exercise.title}
              </button>
            ))}
          </div>

          <h2 style={{marginTop: '40px', fontSize: '1.5rem'}}>Mixed Grammar Review</h2>
          <div className="task-grid">
            {grammarMixed.exercises.map((exercise) => (
              <button
                key={`grammar-mixed-${exercise.id}`}
                onClick={() => selectTask(`grammar-mixed-${exercise.id}`)}
                className="task-button"
              >
                <strong>Exercise {exercise.id}</strong>
                <br />
                {exercise.title}
              </button>
            ))}
          </div>
        </header>
      </div>
    );
  }

  // Use of English Page
  if (!currentTask && currentPage === 'use-of-english') {
    return (
      <div className="App">
        <header className="App-header">
          <button onClick={() => setCurrentPage('menu')} className="back-button">
            ← Back to Menu
          </button>
          <h1>Use of English - B2 First</h1>
          <p>Cambridge B2 First Use of English practice tests</p>
          <div className="task-grid">
            {useOfEnglish.exercises.map((exercise) => (
              <button
                key={`use-of-english-${exercise.id}`}
                onClick={() => selectTask(`use-of-english-${exercise.id}`)}
                className="task-button"
              >
                <strong>Test {exercise.id}</strong>
                <br />
                {exercise.title}
              </button>
            ))}
          </div>
        </header>
      </div>
    );
  }

  // Writing Exercises Page
  if (!currentTask && currentPage === 'writing') {
    return (
      <div className="App">
        <header className="App-header">
          <button onClick={() => setCurrentPage('menu')} className="back-button">
            ← Back to Menu
          </button>
          <h1>B2/C1 Writing Exercises</h1>
          <p>{writingData.meta.description}</p>
          <div className="task-grid">
            {writingData.exercises.map((exercise) => (
              <button
                key={`writing-${exercise.id}`}
                onClick={() => selectTask(`writing-${exercise.id}`)}
                className="task-button"
              >
                <strong>Exercise {exercise.id}</strong>
                <br />
                {exercise.title}
              </button>
            ))}
          </div>
        </header>
      </div>
    );
  }

  return (
    <div className="App">
      <header className="App-header">
        <div className="quiz-header">
          <button onClick={() => setCurrentTask(null)} className="back-button">
            ← Back to {currentPage === 'phrasal-verbs' ? 'Phrasal Verbs' : currentPage === 'writing' ? 'Writing Exercises' : currentPage === 'use-of-english' ? 'Use of English' : 'Grammar'}
          </button>
          <h2>Task {currentTask.id}: {currentTask.title}</h2>
          <div className="progress">
            Question {currentQuestion + 1} of {currentTask.questions.length} | Score: {score}
          </div>
        </div>

        <div className="quiz-container">
          {renderQuestion()}

          {feedback && (
            <div className={`feedback ${showResult ? 'show' : ''}`}>
              {feedback}
            </div>
          )}

          <div className="button-container">
            {!showResult ? (
              <button
                onClick={checkAnswer}
                disabled={!userAnswer && currentTask.type !== 'matching'}
                className="check-button"
              >
                Check Answer
              </button>
            ) : (
              <button onClick={nextQuestion} className="next-button">
                {currentQuestion < currentTask.questions.length - 1 ? 'Next Question' : 'Finish Task'}
              </button>
            )}
          </div>
        </div>
      </header>
    </div>
  );
}

export default App;