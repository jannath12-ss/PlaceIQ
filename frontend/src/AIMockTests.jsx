import { useState, useEffect } from 'react'
import './AIMockTests.css'

const API_URL = 'http://127.0.0.1:8000'

const testCategories = [
  {
    id: 'verbal',
    name: 'Verbal Reasoning',
    description: 'Improve your language and comprehension skills.',
    icon: '✧',
    questions: [
      { question: 'Choose the synonym of "Abundant".', options: ['Rare', 'Plentiful', 'Limited', 'Empty'], answer: 'Plentiful' },
      { question: 'Choose the correctly spelled word.', options: ['Accomodate', 'Acommodate', 'Accommodate', 'Acomodate'], answer: 'Accommodate' },
      { question: 'Complete the sentence: She _____ to college every day.', options: ['go', 'going', 'goes', 'gone'], answer: 'goes' },
      { question: 'Choose the antonym of "Generous".', options: ['Kind', 'Selfish', 'Helpful', 'Friendly'], answer: 'Selfish' },
      { question: 'Choose the synonym of "Rapid".', options: ['Slow', 'Quick', 'Weak', 'Late'], answer: 'Quick' },
      { question: 'Fill in the blank: He is good _____ mathematics.', options: ['in', 'at', 'on', 'for'], answer: 'at' },
      { question: 'Choose the correctly spelled word.', options: ['Seperate', 'Separate', 'Seperete', 'Seprate'], answer: 'Separate' },
      { question: 'What is the plural of "Analysis"?', options: ['Analysises', 'Analyses', 'Analysis', 'Analys'], answer: 'Analyses' },
      { question: 'Choose the antonym of "Ancient".', options: ['Old', 'Historic', 'Modern', 'Traditional'], answer: 'Modern' },
      { question: 'Complete the sentence: Neither of the boys _____ present.', options: ['are', 'were', 'is', 'have'], answer: 'is' },
      { question: 'Choose the synonym of "Assist".', options: ['Help', 'Hinder', 'Stop', 'Avoid'], answer: 'Help' },
      { question: 'Choose the correct sentence.', options: ['She do her work.', 'She does her work.', 'She doing her work.', 'She done her work.'], answer: 'She does her work.' },
      { question: 'What is the opposite of "Expand"?', options: ['Increase', 'Extend', 'Contract', 'Develop'], answer: 'Contract' },
      { question: 'Fill in the blank: I have lived here _____ 2020.', options: ['for', 'since', 'from', 'by'], answer: 'since' },
      { question: 'Choose the synonym of "Honest".', options: ['Truthful', 'Dishonest', 'Careless', 'Unfair'], answer: 'Truthful' },
      { question: 'Choose the correctly spelled word.', options: ['Environment', 'Enviroment', 'Envirnoment', 'Environmant'], answer: 'Environment' },
      { question: 'Identify the adjective: "The beautiful garden attracted visitors."', options: ['Garden', 'Attracted', 'Beautiful', 'Visitors'], answer: 'Beautiful' },
      { question: 'Complete the sentence: If I _____ time, I will call you.', options: ['have', 'had', 'having', 'has'], answer: 'have' },
      { question: 'Choose the antonym of "Temporary".', options: ['Brief', 'Permanent', 'Short', 'Limited'], answer: 'Permanent' },
      { question: 'Choose the synonym of "Accurate".', options: ['Correct', 'Wrong', 'Unclear', 'False'], answer: 'Correct' }
    ]
  },
  {
    id: 'decision',
    name: 'Decision Making',
    description: 'Build logical thinking and decision-making skills.',
    icon: '◇',
    questions: [
      { question: 'You have two urgent tasks. What should you do first?', options: ['Ignore both tasks', 'Prioritise based on urgency and importance', 'Wait until someone reminds you', 'Choose randomly'], answer: 'Prioritise based on urgency and importance' },
      { question: 'A team member makes a mistake. What is the best response?', options: ['Blame them publicly', 'Ignore the issue', 'Discuss it respectfully and find a solution', 'Stop working with them'], answer: 'Discuss it respectfully and find a solution' },
      { question: 'When information is incomplete, you should:', options: ['Make assumptions immediately', 'Gather relevant information', 'Avoid the decision forever', 'Copy another person’s decision'], answer: 'Gather relevant information' },
      { question: 'Two team members disagree about a solution. What should you do?', options: ['Support your closest friend', 'Listen to both sides and compare their ideas', 'Stop the discussion', 'Choose randomly'], answer: 'Listen to both sides and compare their ideas' },
      { question: 'You notice an error in a report before submission. What should you do?', options: ['Submit it anyway', 'Correct and verify the report', 'Delete the entire report', 'Blame another person'], answer: 'Correct and verify the report' },
      { question: 'A project deadline is approaching. What is the best approach?', options: ['Review remaining tasks and create a priority plan', 'Stop working', 'Do tasks in random order', 'Wait for instructions'], answer: 'Review remaining tasks and create a priority plan' },
      { question: 'Two people give you different advice. How should you decide?', options: ['Follow the first advice', 'Evaluate both using reliable information', 'Ignore all advice', 'Choose the more popular opinion'], answer: 'Evaluate both using reliable information' },
      { question: 'Your project has limited resources. What should you consider?', options: ['Personal preferences only', 'Project priorities and requirements', 'The easiest tasks only', 'Unrelated activities'], answer: 'Project priorities and requirements' },
      { question: 'Your current plan is not producing good results. What should you do?', options: ['Continue without changes', 'Review the situation and adjust the plan', 'Abandon the project immediately', 'Ignore the results'], answer: 'Review the situation and adjust the plan' },
      { question: 'A customer reports a problem. What should you do first?', options: ['Argue with the customer', 'Listen and understand the issue', 'Ignore the complaint', 'Blame another department'], answer: 'Listen and understand the issue' },
      { question: 'You have several tasks with the same deadline. What is the best decision?', options: ['Assess importance and effort, then plan the work', 'Choose tasks randomly', 'Avoid all tasks', 'Complete only your favourite task'], answer: 'Assess importance and effort, then plan the work' },
      { question: 'How can you check whether information is reliable?', options: ['Trust every message', 'Verify it using trustworthy sources', 'Choose the shortest explanation', 'Share it without checking'], answer: 'Verify it using trustworthy sources' },
      { question: 'A colleague suggests a different method for completing a task. What should you do?', options: ['Reject it immediately', 'Evaluate its benefits and drawbacks', 'Accept it without thinking', 'Stop the task'], answer: 'Evaluate its benefits and drawbacks' },
      { question: 'A decision you made has caused a problem. What should you do?', options: ['Hide the issue', 'Accept responsibility and work on a solution', 'Blame the team', 'Ignore the consequences'], answer: 'Accept responsibility and work on a solution' },
      { question: 'You receive a task outside your current knowledge. What should you do?', options: ['Pretend you understand it', 'Seek guidance and learn what is needed', 'Refuse without discussion', 'Submit incomplete work'], answer: 'Seek guidance and learn what is needed' },
      { question: 'You have two possible solutions to a problem. How should you choose?', options: ['Choose the fastest without checking', 'Compare evidence, risks and expected outcomes', 'Choose randomly', 'Avoid making a decision'], answer: 'Compare evidence, risks and expected outcomes' },
      { question: 'A new urgent request arrives while you are working. What should you do?', options: ['Immediately abandon everything', 'Review priorities and communicate with relevant people', 'Ignore the request', 'Promise to do everything at once'], answer: 'Review priorities and communicate with relevant people' },
      { question: 'The same problem happens repeatedly in a project. What should you do?', options: ['Treat every occurrence separately', 'Identify the cause and suggest improvements', 'Ignore the problem', 'Blame the newest team member'], answer: 'Identify the cause and suggest improvements' },
      { question: 'A decision will affect the whole team. What is the best approach?', options: ['Decide without telling anyone', 'Consider relevant team input', 'Ask only one unrelated person', 'Avoid the decision'], answer: 'Consider relevant team input' },
      { question: 'After completing a project, what should the team do?', options: ['Forget the project immediately', 'Review outcomes and identify lessons', 'Delete all project records', 'Avoid discussing the results'], answer: 'Review outcomes and identify lessons' }
    ]
  },
  {
    id: 'quantitative',
    name: 'Quantitative Reasoning',
    description: 'Practice numerical ability and problem solving.',
    icon: '∑',
    questions: [
      { question: 'What is 20% of 250?', options: ['25', '40', '50', '60'], answer: '50' },
      { question: 'Find the next number: 2, 4, 8, 16, __.', options: ['20', '24', '30', '32'], answer: '32' },
      { question: 'A product costs ₹500. What is its price after a 10% discount?', options: ['₹400', '₹450', '₹475', '₹490'], answer: '₹450' },
      { question: 'What is 15 + 27?', options: ['32', '40', '42', '45'], answer: '42' },
      { question: 'What is 12 × 8?', options: ['84', '86', '96', '108'], answer: '96' },
      { question: 'What is 9 squared?', options: ['18', '72', '81', '99'], answer: '81' },
      { question: 'What is 144 ÷ 12?', options: ['10', '11', '12', '14'], answer: '12' },
      { question: 'What is 25% less than 800?', options: ['500', '550', '600', '650'], answer: '600' },
      { question: 'Find the average of 10, 20 and 30.', options: ['15', '20', '25', '30'], answer: '20' },
      { question: 'What percentage is 3/4?', options: ['25%', '50%', '75%', '80%'], answer: '75%' },
      { question: 'Find the next number: 5, 10, 15, 20, __.', options: ['22', '25', '30', '35'], answer: '25' },
      { question: 'A vehicle travels 120 km in 2 hours. What is its average speed?', options: ['40 km/h', '50 km/h', '60 km/h', '70 km/h'], answer: '60 km/h' },
      { question: 'What is 35% of 200?', options: ['50', '60', '70', '80'], answer: '70' },
      { question: 'If 5 pens cost ₹50, what is the cost of one pen?', options: ['₹5', '₹10', '₹15', '₹20'], answer: '₹10' },
      { question: 'Find the perimeter of a square with side 6 cm.', options: ['12 cm', '18 cm', '24 cm', '36 cm'], answer: '24 cm' },
      { question: 'What is 2³?', options: ['4', '6', '8', '9'], answer: '8' },
      { question: 'A number increases from 100 to 120. What is the percentage increase?', options: ['10%', '15%', '20%', '25%'], answer: '20%' },
      { question: 'Find the average of 5, 10, 15 and 20.', options: ['10', '12.5', '15', '20'], answer: '12.5' },
      { question: 'What is the area of a rectangle with length 8 cm and width 5 cm?', options: ['13 cm²', '26 cm²', '40 cm²', '45 cm²'], answer: '40 cm²' },
      { question: 'If 3x = 27, what is x?', options: ['6', '7', '8', '9'], answer: '9' }
    ]
  },
  {
    id: 'abstract',
    name: 'Abstract Reasoning',
    description: 'Develop pattern recognition and logical thinking.',
    icon: '◎',
    questions: [
      { question: 'Find the next number: 3, 6, 9, 12, __.', options: ['13', '14', '15', '18'], answer: '15' },
      { question: 'Which shape has four equal sides?', options: ['Triangle', 'Circle', 'Square', 'Oval'], answer: 'Square' },
      { question: 'Find the odd one out: 2, 4, 6, 9, 10.', options: ['2', '4', '9', '10'], answer: '9' },
      { question: 'If A = 1, B = 2 and C = 3, what is the value of D?', options: ['2', '3', '4', '5'], answer: '4' },
      { question: 'Find the next number: 1, 4, 9, 16, __.', options: ['20', '24', '25', '36'], answer: '25' },
      { question: 'Which one does not belong?', options: ['January', 'March', 'Monday', 'June'], answer: 'Monday' },
      { question: 'Find the next letter: A, C, E, G, __.', options: ['H', 'I', 'J', 'K'], answer: 'I' },
      { question: 'Find the next number: 10, 20, 30, 40, __.', options: ['45', '50', '55', '60'], answer: '50' },
      { question: 'How many sides does a triangle have?', options: ['2', '3', '4', '5'], answer: '3' },
      { question: 'Find the next number: 100, 90, 80, 70, __.', options: ['50', '55', '60', '65'], answer: '60' },
      { question: 'Which one does not belong?', options: ['Rose', 'Lotus', 'Mango', 'Jasmine'], answer: 'Mango' },
      { question: 'Find the next letter: B, D, F, H, __.', options: ['I', 'J', 'K', 'L'], answer: 'J' },
      { question: 'Find the next number: 2, 6, 18, 54, __.', options: ['108', '126', '162', '216'], answer: '162' },
      { question: 'Which number is different from the others?', options: ['4', '9', '16', '20'], answer: '20' },
      { question: 'If CAT is coded as DBU, how is DOG coded?', options: ['EPH', 'EOG', 'FPH', 'DNG'], answer: 'EPH' },
      { question: 'Find the next number: 1, 1, 2, 3, 5, __.', options: ['6', '7', '8', '10'], answer: '8' },
      { question: 'Which one is not a traditional primary colour in the RYB colour model?', options: ['Red', 'Blue', 'Green', 'Yellow'], answer: 'Green' },
      { question: 'Find the next number: 7, 14, 21, 28, __.', options: ['30', '32', '35', '42'], answer: '35' },
      { question: 'Bird is to Fly as Fish is to ____.', options: ['Run', 'Swim', 'Walk', 'Jump'], answer: 'Swim' },
      { question: 'Find the next letter: Z, X, V, T, __.', options: ['Q', 'R', 'S', 'U'], answer: 'R' },
      { question: 'Which number breaks the pattern: 2, 3, 5, 9?', options: ['2', '3', '5', '9'], answer: '9' }
    ]
  },
  {
    id: 'situational',
    name: 'Situational Judgement Test',
    description: 'Learn how to respond to workplace situations.',
    icon: '✦',
    questions: [
      { question: 'Your team is falling behind on a project. What should you do?', options: ['Blame your teammates', 'Discuss the issue and plan the remaining work', 'Stop contributing', 'Ignore the deadline'], answer: 'Discuss the issue and plan the remaining work' },
      { question: 'You receive feedback about your work. What is the best response?', options: ['Reject all feedback', 'Listen and identify ways to improve', 'Argue immediately', 'Ignore the feedback'], answer: 'Listen and identify ways to improve' },
      { question: 'A colleague asks for help while you are busy. You should:', options: ['Be rude', 'Ignore them', 'Explain your availability and help when possible', 'Leave your own task unfinished'], answer: 'Explain your availability and help when possible' },
      { question: 'A team member is being left out of a discussion. What should you do?', options: ['Continue without them', 'Encourage them to contribute', 'Make jokes about them', 'End the discussion'], answer: 'Encourage them to contribute' },
      { question: 'You receive instructions that are unclear. What should you do?', options: ['Guess what is required', 'Ask for clarification', 'Submit random work', 'Ignore the task'], answer: 'Ask for clarification' },
      { question: 'A customer is unhappy with a service. What should you do?', options: ['Argue with the customer', 'Listen calmly and understand the concern', 'Ignore the customer', 'Blame another employee'], answer: 'Listen calmly and understand the concern' },
      { question: 'You missed an important meeting. What should you do?', options: ['Pretend you attended', 'Apologise and ask for important updates', 'Blame the organiser', 'Avoid your colleagues'], answer: 'Apologise and ask for important updates' },
      { question: 'A colleague takes credit for your contribution. What should you do?', options: ['Start an argument publicly', 'Discuss the matter calmly and provide evidence', 'Spread rumours', 'Stop contributing'], answer: 'Discuss the matter calmly and provide evidence' },
      { question: 'You finish your assigned work early. What should you do?', options: ['Leave without informing anyone', 'Review your work and ask if help is needed', 'Disturb other colleagues', 'Delete completed work'], answer: 'Review your work and ask if help is needed' },
      { question: 'You receive confidential company information. What should you do?', options: ['Share it with friends', 'Follow the organisation’s privacy procedures', 'Post it online', 'Send it to everyone'], answer: 'Follow the organisation’s privacy procedures' },
      { question: 'You disagree with a colleague during a meeting. What should you do?', options: ['Interrupt them', 'Listen respectfully and focus on facts', 'Make personal comments', 'Leave the meeting'], answer: 'Listen respectfully and focus on facts' },
      { question: 'You realise you may not meet a deadline. What should you do?', options: ['Stay silent until the deadline passes', 'Inform the relevant person early and discuss a plan', 'Submit unfinished work without explanation', 'Blame someone else'], answer: 'Inform the relevant person early and discuss a plan' },
      { question: 'A new member joins your team. What should you do?', options: ['Avoid speaking to them', 'Welcome them and help them understand the work', 'Give them all your tasks', 'Exclude them from discussions'], answer: 'Welcome them and help them understand the work' },
      { question: 'You receive a suspicious email at work. What should you do?', options: ['Click every link', 'Follow security procedures and report it', 'Forward it to everyone', 'Share your password'], answer: 'Follow security procedures and report it' },
      { question: 'Your manager assigns a task but the expected result is unclear. What should you do?', options: ['Make assumptions', 'Ask questions to understand the task', 'Ignore the assignment', 'Submit unrelated work'], answer: 'Ask questions to understand the task' },
      { question: 'A teammate is struggling with their workload. What should you do?', options: ['Criticise them', 'Offer reasonable support and discuss priorities', 'Ignore the situation', 'Take over every task without discussion'], answer: 'Offer reasonable support and discuss priorities' },
      { question: 'You notice incorrect information in a presentation before it is shared. What should you do?', options: ['Leave it unchanged', 'Verify and correct the information', 'Hide the presentation', 'Blame the presenter'], answer: 'Verify and correct the information' },
      { question: 'You notice a possible violation of workplace policy. What should you do?', options: ['Ignore it', 'Raise the concern through the appropriate channel', 'Spread it as gossip', 'Post about it publicly'], answer: 'Raise the concern through the appropriate channel' },
      { question: 'Project requirements change during the work. What should you do?', options: ['Continue with the old plan without checking', 'Understand the new requirement and update the plan', 'Stop communicating', 'Ignore the change'], answer: 'Understand the new requirement and update the plan' },
      { question: 'Your project has been completed successfully. What should you do next?', options: ['Forget everything about it', 'Review the outcome and share lessons learned', 'Delete all records', 'Avoid team feedback'], answer: 'Review the outcome and share lessons learned' }
    ]
  }
]

function AIMockTests() {
  const [activeTest, setActiveTest] = useState(null)
  const [answers, setAnswers] = useState({})
  const [results, setResults] = useState({})
  const [resultTotals, setResultTotals] = useState({})
  const [showResult, setShowResult] = useState(false)

  const [saving, setSaving] = useState(false)
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [apiError, setApiError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadResults() {
      const token = sessionStorage.getItem('access_token')

      if (!token) {
        setApiError('Please log in to access your mock test results.')
        setLoadingHistory(false)
        return
      }

      try {
        const response = await fetch(
          `${API_URL}/student/mock-tests/results`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(
            data.detail || 'Unable to load mock test history.'
          )
        }

        if (!cancelled) {
          const previousResults = {}
          const previousTotals = {}

          data.results.forEach(result => {
            if (previousResults[result.category_id] === undefined) {
              previousResults[result.category_id] = result.score
              previousTotals[result.category_id] = result.total_questions
            }
          })

          setResults(previousResults)
          setResultTotals(previousTotals)
          setApiError('')
        }

      } catch (error) {
        if (!cancelled) {
          setApiError(
            error.message || 'Unable to load mock test history.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoadingHistory(false)
        }
      }
    }

    loadResults()

    return () => {
      cancelled = true
    }
  }, [])

  const completedCount = Object.keys(results).length

  const overallProgress = Math.round(
    (completedCount / testCategories.length) * 100
  )

  function startTest(category) {
    setActiveTest(category)
    setAnswers({})
    setShowResult(false)
    setApiError('')
  }

  function selectAnswer(questionIndex, answer) {
    setAnswers(previous => ({
      ...previous,
      [questionIndex]: answer
    }))
  }

  async function submitTest() {
    if (!activeTest || saving) return

    if (Object.keys(answers).length !== activeTest.questions.length) {
      setApiError('Please answer all questions before submitting.')
      return
    }

    const score = activeTest.questions.reduce((total, question, index) => {
      return total + (answers[index] === question.answer ? 1 : 0)
    }, 0)

    const totalQuestions = activeTest.questions.length
    const token = sessionStorage.getItem('access_token')

    if (!token) {
      setApiError('Your login session is missing. Please log in again.')
      return
    }

    setSaving(true)
    setApiError('')

    try {
      const response = await fetch(
        `${API_URL}/student/mock-tests/results`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            category_id: activeTest.id,
            category_name: activeTest.name,
            score: score,
            total_questions: totalQuestions,
            answers: Object.fromEntries(
              Object.entries(answers).map(([index, answer]) => [
                String(Number(index) + 1),
                answer
              ])
            )
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || 'Unable to save your test result.'
        )
      }

      setResults(previous => ({
        ...previous,
        [activeTest.id]: score
      }))

      setResultTotals(previous => ({
        ...previous,
        [activeTest.id]: totalQuestions
      }))

      setShowResult(true)

    } catch (error) {
      setApiError(
        error.message || 'Something went wrong while saving your result.'
      )
    } finally {
      setSaving(false)
    }
  }

  function closeTest() {
    setActiveTest(null)
    setAnswers({})
    setShowResult(false)
    setApiError('')
  }

  function handleLogout() {
    sessionStorage.removeItem('access_token')
    sessionStorage.removeItem('user_role')
    window.location.href = '/login'
  }

  return (
    <div className="mock-page">
      <aside className="mock-sidebar">
        <h2>PlaceIQ<span>.</span></h2>

        <p className="mock-sidebar-label">
          STUDENT WORKSPACE
        </p>

        <a href="/dashboard">⌂ Dashboard</a>
        <a href="/profile">♙ My Profile</a>
        <a href="/mock-tests" className="mock-active">✧ AI Mock Tests</a>
        <a href="/dashboard#resume">◇ Resume Analyzer</a>
        <a href="/opportunities">↗ Opportunities</a>
        <a href="/applications">▤ Applications</a>

        <button
          type="button"
          className="mock-logout"
          onClick={handleLogout}
        >
          Logout ↗
        </button>
      </aside>

      <main className="mock-main">
        <header className="mock-header">
          <div>
            <span className="mock-eyebrow">
              PLACEMENT PREPARATION
            </span>

            <h1>AI Mock Tests</h1>

            <p>
              Practice, improve your skills, and prepare for placements.
            </p>
          </div>

          <div className="mock-header-icon">
            ✧
          </div>
        </header>

        {apiError && (
          <p role="alert">
            {apiError}
          </p>
        )}

        {loadingHistory && (
          <p>Loading your mock test history...</p>
        )}

        {activeTest ? (
          <section className="mock-test-panel">
            <button
              type="button"
              className="mock-back"
              onClick={closeTest}
            >
              ← Back to Mock Tests
            </button>

            <span className="mock-eyebrow">
              PRACTICE SESSION
            </span>

            <h2>{activeTest.name}</h2>

            <p className="mock-test-description">
              Answer all the questions and submit to see your result.
            </p>

            {showResult ? (
              <div className="mock-result">
                <div className="mock-result-icon">
                  ✓
                </div>

                <span className="mock-eyebrow">
                  TEST COMPLETED
                </span>

                <h2>Your Result</h2>

                <p className="mock-score">
                  {results[activeTest.id]} / {resultTotals[activeTest.id] || activeTest.questions.length}
                </p>

                <p>
                  You answered {results[activeTest.id]} questions correctly.
                </p>

                <p>
                  Percentage: {Math.round(
                    (results[activeTest.id] /
                      (resultTotals[activeTest.id] || activeTest.questions.length)) * 100
                  )}%
                </p>

                <button
                  type="button"
                  onClick={closeTest}
                >
                  Back to Categories
                </button>
              </div>
            ) : (
              <>
                <div className="mock-question-progress">
                  {Object.keys(answers).length} of {activeTest.questions.length} answered
                </div>

                {activeTest.questions.map((question, index) => (
                  <div className="mock-question" key={index}>
                    <span>
                      QUESTION {index + 1}
                    </span>

                    <h3>
                      {question.question}
                    </h3>

                    <div className="mock-options">
                      {question.options.map(option => (
                        <label
                          className={
                            answers[index] === option
                              ? 'mock-option selected'
                              : 'mock-option'
                          }
                          key={option}
                        >
                          <input
                            type="radio"
                            name={`question-${index}`}
                            value={option}
                            checked={answers[index] === option}
                            onChange={() => selectAnswer(index, option)}
                          />

                          {option}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  className="mock-submit"
                  onClick={submitTest}
                  disabled={
                    saving ||
                    Object.keys(answers).length !== activeTest.questions.length
                  }
                >
                  {saving ? 'Saving Result...' : 'Submit Test →'}
                </button>
              </>
            )}
          </section>
        ) : (
          <>
            <section className="mock-overview">
              <div className="mock-overview-card">
                <div className="mock-card-top">
                  <span>OVERALL PROGRESS</span>
                  <span className="mock-small-icon">◷</span>
                </div>

                <h2>{overallProgress}%</h2>

                <p>
                  {completedCount} of {testCategories.length} sections completed
                </p>

                <div className="mock-progress-track">
                  <div
                    className="mock-progress-fill"
                    style={{ width: `${overallProgress}%` }}
                  />
                </div>
              </div>

              <div className="mock-overview-card last-session">
                <div className="mock-card-top">
                  <span>LAST SESSION</span>
                  <span className="mock-small-icon">✧</span>
                </div>

                <h2>
                  {completedCount > 0 ? 'Completed' : 'Not started'}
                </h2>

                <p>
                  {completedCount > 0
                    ? `${completedCount} practice section(s) completed`
                    : 'Start your first practice session today.'}
                </p>

                <button
                  type="button"
                  onClick={() => startTest(testCategories[0])}
                >
                  {completedCount > 0
                    ? 'Practice Again'
                    : 'Start Practising'} →
                </button>
              </div>
            </section>

            <section className="mock-sections-heading">
              <div>
                <span className="mock-eyebrow">
                  YOUR PREPARATION
                </span>

                <h2>Test Sections</h2>

                <p>
                  Choose a section and begin your practice session.
                </p>
              </div>

              <span className="mock-section-count">
                {testCategories.length} Sections
              </span>
            </section>

            <section className="mock-category-grid">
              {testCategories.map((category, index) => {
                const completed = results[category.id] !== undefined

                const score = completed
                  ? results[category.id]
                  : 0

                const totalQuestions = resultTotals[category.id] || category.questions.length

                const scorePercentage = completed
                  ? (score / totalQuestions) * 100
                  : 0

                return (
                  <article
                    className="mock-category-card"
                    key={category.id}
                  >
                    <div className="mock-category-top">
                      <span className="mock-category-icon">
                        {category.icon}
                      </span>

                      <span
                        className={
                          completed
                            ? 'mock-status done'
                            : 'mock-status'
                        }
                      >
                        {completed ? 'Completed' : 'Not Started'}
                      </span>
                    </div>

                    <span className="mock-category-number">
                      0{index + 1} / PRACTICE
                    </span>

                    <h3>{category.name}</h3>

                    <p>{category.description}</p>

                    <div className="mock-category-progress">
                      <div className="mock-progress-track">
                        <div
                          className="mock-progress-fill"
                          style={{ width: `${scorePercentage}%` }}
                        />
                      </div>

                      <span>
                        {completed
                          ? `${score}/${totalQuestions} correct`
                          : 'Not attempted'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => startTest(category)}
                    >
                      {completed ? 'Try Again' : 'Start Test'} ↗
                    </button>
                  </article>
                )
              })}
            </section>
          </>
        )}
      </main>
    </div>
  )
}

export default AIMockTests