import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Survey, SurveyQuestion } from '../types/database';
import { FileText, Plus, Clock, CheckCircle } from 'lucide-react';

export function Surveys() {
  const { profile } = useAuth();
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedSurvey, setSelectedSurvey] = useState<Survey | null>(null);
  const [surveyQuestions, setSurveyQuestions] = useState<SurveyQuestion[]>([]);

  useEffect(() => {
    fetchSurveys();
  }, []);

  const fetchSurveys = async () => {
    const { data } = await supabase
      .from('surveys')
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (data) setSurveys(data);
  };

  const fetchSurveyQuestions = async (surveyId: string) => {
    const { data } = await supabase
      .from('survey_questions')
      .select('*')
      .eq('survey_id', surveyId)
      .order('order_index');

    if (data) setSurveyQuestions(data);
  };

  const handleSurveyClick = async (survey: Survey) => {
    setSelectedSurvey(survey);
    await fetchSurveyQuestions(survey.id);
  };

  const handleSubmitSurvey = async (answers: Record<string, any>) => {
    if (!selectedSurvey || !profile) return;

    const responses = Object.entries(answers).map(([questionId, answer]) => ({
      survey_id: selectedSurvey.id,
      user_id: profile.id,
      question_id: questionId,
      answer,
    }));

    const { error } = await supabase.from('survey_responses').insert(responses);

    if (!error) {
      await supabase.from('activities').insert({
        user_id: profile.id,
        activity_type: 'survey_completed',
        points_earned: 50,
        description: `Completed survey: ${selectedSurvey.title}`,
      });

      await supabase
        .from('profiles')
        .update({ points: (profile.points || 0) + 50 })
        .eq('id', profile.id);

      setSelectedSurvey(null);
      setSurveyQuestions([]);
      alert('Survey submitted successfully! You earned 50 points.');
    }
  };

  if (selectedSurvey) {
    return <SurveyForm survey={selectedSurvey} questions={surveyQuestions} onSubmit={handleSubmitSurvey} onCancel={() => setSelectedSurvey(null)} />;
  }

  return (
    <div className="p-4 lg:p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Active Surveys</h2>
        {profile?.role === 'admin' && (
  <button
    onClick={() => setShowCreateModal(true)}
    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
  >
    <Plus className="w-5 h-5" />
    Create Survey
  </button>
)}

      </div>

      {surveys.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {surveys.map((survey) => (
            <div
              key={survey.id}
              onClick={() => handleSurveyClick(survey)}
              className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all cursor-pointer"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-2">{survey.title}</h3>
                  <p className="text-sm text-gray-600 mb-4">{survey.description}</p>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Clock className="w-4 h-4" />
                    {survey.ends_at
                      ? `Ends ${new Date(survey.ends_at).toLocaleDateString()}`
                      : 'No deadline'}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Active Surveys</h3>
          <p className="text-gray-600">Check back later for new surveys to participate in!</p>
        </div>
      )}

     {profile?.role === 'admin' && showCreateModal && (
    <CreateSurveyModal 
        onClose={() => setShowCreateModal(false)} 
        onCreated={fetchSurveys} 
    />
)}

    </div>
  );
}

function SurveyForm({
  survey,
  questions,
  onSubmit,
  onCancel,
}: {
  survey: Survey;
  questions: SurveyQuestion[];
  onSubmit: (answers: Record<string, any>) => void;
  onCancel: () => void;
}) {
  const [answers, setAnswers] = useState<Record<string, any>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(answers);
  };

  return (
    <div className="p-4 lg:p-8">
      <div className="max-w-3xl mx-auto">
        <button onClick={onCancel} className="text-blue-600 hover:text-blue-700 mb-6 font-medium">
          ← Back to Surveys
        </button>

        <div className="bg-white rounded-xl p-8 border border-gray-200 shadow-sm">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">{survey.title}</h2>
          {survey.description && <p className="text-gray-600 mb-8 text-lg">{survey.description}</p>}

          <form onSubmit={handleSubmit} className="space-y-8">
            {questions.map((question, index) => (
              <div key={question.id} className="space-y-3 p-5 bg-gray-50 rounded-xl border border-gray-100">
                <label className="block text-lg font-medium text-gray-900">
                  <span className="text-gray-400 font-bold mr-2">0{index + 1}</span>
                  {question.question_text}
                </label>

                {/* LOGIC: Check for Multiple Choice options from Database */}
                {question.question_type === 'multiple_choice' && question.options && (
                  <div className="space-y-3 mt-3">
                    {(question.options as any[]).map((option: any, optIndex: number) => (
                      <label 
                        key={optIndex} 
                        className={`flex items-center gap-3 p-4 border rounded-lg cursor-pointer transition-all ${
                          answers[question.id] === option.value 
                            ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500' 
                            : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-md'
                        }`}
                      >
                        <input
                          type="radio"
                          name={question.id}
                          value={option.value}
                          onChange={(e) => setAnswers({ ...answers, [question.id]: e.target.value })}
                          required
                          className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-gray-700 font-medium">{option.label}</span>
                      </label>
                    ))}
                  </div>
                )}

                {/* LOGIC: Text Input */}
                {question.question_type === 'text' && (
                  <textarea
                    onChange={(e) => setAnswers({ ...answers, [question.id]: e.target.value })}
                    required
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                    placeholder="Type your answer here..."
                  />
                )}

                {/* LOGIC: Rating Buttons */}
                {question.question_type === 'rating' && (
                  <div className="flex gap-3 mt-2">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => setAnswers({ ...answers, [question.id]: rating })}
                        className={`w-14 h-14 rounded-xl border-2 font-bold text-xl transition-all transform hover:scale-105 ${
                          answers[question.id] === rating
                            ? 'border-blue-600 bg-blue-600 text-white shadow-lg scale-105'
                            : 'border-gray-200 bg-white text-gray-500 hover:border-blue-300 hover:text-blue-600'
                        }`}
                      >
                        {rating}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <div className="flex gap-4 pt-6 border-t border-gray-100">
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white py-3.5 rounded-xl font-bold text-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-200"
              >
                <CheckCircle className="w-6 h-6" />
                Submit Survey
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="px-8 py-3.5 border border-gray-300 rounded-xl font-medium hover:bg-gray-50 text-gray-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function CreateSurveyModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const { profile } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState<Array<{ text: string; type: string; options: string[] }>>([
    { text: '', type: 'multiple_choice', options: ['Option 1', 'Option 2'] },
  ]);

  const handleOptionChange = (qIndex: number, oIndex: number, value: string) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].options[oIndex] = value;
    setQuestions(newQuestions);
  };

  const addOption = (qIndex: number) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].options.push(`Option ${newQuestions[qIndex].options.length + 1}`);
    setQuestions(newQuestions);
  };

  const removeOption = (qIndex: number, oIndex: number) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].options = newQuestions[qIndex].options.filter((_, i) => i !== oIndex);
    setQuestions(newQuestions);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    const { data: survey, error: surveyError } = await supabase
      .from('surveys')
      .insert({
        title,
        description,
        created_by: profile.id,
        status: 'active',
      })
      .select()
      .single();

    if (!surveyError && survey) {
      const questionInserts = questions.map((q, index) => ({
        survey_id: survey.id,
        question_text: q.text,
        question_type: q.type,
        order_index: index,
        options:
          q.type === 'multiple_choice'
            ? q.options.map((opt) => ({ value: opt.toLowerCase().replace(/\s/g, '_'), label: opt }))
            : null,
      }));

      await supabase.from('survey_questions').insert(questionInserts);
      onCreated();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Create New Survey</h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-4">
            <label className="block text-sm font-medium text-gray-700">Questions</label>
            {questions.map((q, qIndex) => (
              <div key={qIndex} className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={q.text}
                    onChange={(e) => {
                      const newQuestions = [...questions];
                      newQuestions[qIndex].text = e.target.value;
                      setQuestions(newQuestions);
                    }}
                    placeholder={`Question ${qIndex + 1}`}
                    required
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <select
                    value={q.type}
                    onChange={(e) => {
                      const newQuestions = [...questions];
                      newQuestions[qIndex].type = e.target.value;
                      setQuestions(newQuestions);
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="multiple_choice">Multiple Choice</option>
                    <option value="text">Text</option>
                    <option value="rating">Rating</option>
                  </select>
                </div>

                {q.type === 'multiple_choice' && (
                  <div className="pl-4 space-y-2 border-l-2 border-blue-200">
                    <p className="text-xs font-semibold text-gray-500 uppercase">Answer Options</p>
                    {q.options.map((option, oIndex) => (
                      <div key={oIndex} className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                        <input
                          type="text"
                          value={option}
                          onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                          className="flex-1 px-3 py-1 text-sm border border-gray-300 rounded hover:border-blue-400 focus:border-blue-500 outline-none"
                        />
                        {q.options.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeOption(qIndex, oIndex)}
                            className="text-red-400 hover:text-red-600"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addOption(qIndex)}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                    >
                      + Add Option
                    </button>
                  </div>
                )}

                {q.type === 'rating' && (
                  <div className="pl-4">
                    <span className="inline-block px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
                      ⭐ Scale: 1 to 5 stars
                    </span>
                  </div>
                )}
              </div>
            ))}
            
            <button
              type="button"
              onClick={() => setQuestions([...questions, { text: '', type: 'multiple_choice', options: ['Option 1', 'Option 2'] }])}
              className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors"
            >
              + Add Another Question
            </button>
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
            >
              Create Survey
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}