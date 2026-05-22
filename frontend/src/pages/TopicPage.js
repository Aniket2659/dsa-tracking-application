import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  FiArrowLeft,
  FiYoutube,
  FiExternalLink,
  FiBookOpen,
  FiCheckCircle,
  FiCircle,
  FiFilter,
} from 'react-icons/fi';
import { SiLeetcode, SiCodeforces } from 'react-icons/si';

const API_URL = process.env.REACT_APP_API_URL || '';

const TopicPage = () => {
  const { id } = useParams();
  const [topic, setTopic] = useState(null);
  const [completedProblems, setCompletedProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [toggling, setToggling] = useState({});

  const fetchData = useCallback(async () => {
    try {
      const [topicRes, progressRes] = await Promise.all([
        axios.get(`${API_URL}/api/topics/${id}`),
        axios.get(`${API_URL}/api/progress`),
      ]);
      setTopic(topicRes.data);
      setCompletedProblems(progressRes.data.completedProblems || []);
    } catch (err) {
      toast.error('Failed to load topic');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const toggleProblem = async (problemId) => {
    // Optimistic update
    setToggling((prev) => ({ ...prev, [problemId]: true }));
    const isCompleted = completedProblems.includes(problemId);

    setCompletedProblems((prev) =>
      isCompleted ? prev.filter((p) => p !== problemId) : [...prev, problemId]
    );

    try {
      await axios.put(`${API_URL}/api/progress/toggle/${problemId}`);
      if (!isCompleted) {
        toast.success('Problem marked as completed!', { icon: '✅' });
      }
    } catch (err) {
      // Revert on error
      setCompletedProblems((prev) =>
        isCompleted ? [...prev, problemId] : prev.filter((p) => p !== problemId)
      );
      toast.error('Failed to update progress');
    } finally {
      setToggling((prev) => ({ ...prev, [problemId]: false }));
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
          <p className="text-surface-700 text-sm font-medium">Loading problems...</p>
        </div>
      </div>
    );
  }

  if (!topic) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-surface-700 text-lg">Topic not found</p>
        <Link to="/dashboard" className="btn-primary inline-block mt-4">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const filteredProblems =
    filter === 'All'
      ? topic.problems
      : filter === 'Completed'
      ? topic.problems.filter((p) => completedProblems.includes(p._id))
      : filter === 'Pending'
      ? topic.problems.filter((p) => !completedProblems.includes(p._id))
      : topic.problems.filter((p) => p.difficulty === filter);

  const completedInTopic = topic.problems.filter((p) => completedProblems.includes(p._id)).length;
  const topicPercent = topic.problems.length
    ? Math.round((completedInTopic / topic.problems.length) * 100)
    : 0;

  const diffCounts = { Easy: 0, Medium: 0, Hard: 0 };
  topic.problems.forEach((p) => diffCounts[p.difficulty]++);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Back button */}
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-surface-700 hover:text-brand-600 font-medium mb-6 transition-colors"
      >
        <FiArrowLeft size={16} />
        Back to Dashboard
      </Link>

      {/* Topic header */}
      <div className="card p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="text-4xl">{topic.icon}</span>
            <div>
              <h1 className="font-display text-2xl font-bold text-surface-800">{topic.name}</h1>
              <p className="text-surface-700 text-sm mt-0.5">{topic.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-6 text-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-surface-800">{completedInTopic}</div>
              <div className="text-surface-700 text-xs">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-surface-800">{topic.problems.length}</div>
              <div className="text-surface-700 text-xs">Total</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-brand-600">{topicPercent}%</div>
              <div className="text-surface-700 text-xs">Done</div>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-5">
          <div className="w-full h-3 bg-surface-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-brand-500 to-brand-400 rounded-full transition-all duration-700 ease-out"
              style={{ width: `${topicPercent}%` }}
            />
          </div>
        </div>

        {/* Difficulty breakdown */}
        <div className="flex gap-3 mt-4">
          <span className="badge-easy">{diffCounts.Easy} Easy</span>
          <span className="badge-medium">{diffCounts.Medium} Medium</span>
          <span className="badge-hard">{diffCounts.Hard} Hard</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 mb-5 flex-wrap">
        <FiFilter size={16} className="text-surface-300" />
        {['All', 'Easy', 'Medium', 'Hard', 'Completed', 'Pending'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all ${
              filter === f
                ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                : 'bg-white text-surface-700 border-surface-200 hover:border-brand-300 hover:text-brand-600'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Problems table */}
      <div className="card overflow-hidden">
        {/* Table header */}
        <div className="hidden sm:grid grid-cols-[44px_1fr_90px_auto] gap-4 items-center px-5 py-3 bg-surface-50 border-b border-surface-200 text-xs font-semibold text-surface-700 uppercase tracking-wider">
          <span>Status</span>
          <span>Problem</span>
          <span>Level</span>
          <span className="text-center">Resources</span>
        </div>

        {filteredProblems.length === 0 ? (
          <div className="text-center py-12 text-surface-700">
            <p className="text-sm">No problems match the current filter.</p>
          </div>
        ) : (
          <div className="divide-y divide-surface-200">
            {filteredProblems.map((problem, i) => {
              const isCompleted = completedProblems.includes(problem._id);
              const isTogglingThis = toggling[problem._id];

              return (
                <div
                  key={problem._id}
                  className={`grid grid-cols-1 sm:grid-cols-[44px_1fr_90px_auto] gap-3 sm:gap-4 items-center px-5 py-4 transition-colors duration-200 ${
                    isCompleted ? 'bg-emerald-50/40' : 'hover:bg-surface-50'
                  }`}
                  style={{ animationDelay: `${i * 30}ms` }}
                >
                  {/* Checkbox */}
                  <div className="flex sm:block items-center gap-3">
                    <button
                      onClick={() => toggleProblem(problem._id)}
                      disabled={isTogglingThis}
                      className={`checkbox-wrapper flex-shrink-0 transition-all duration-200 ${
                        isTogglingThis ? 'opacity-50' : ''
                      }`}
                      aria-label={isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
                    >
                      {isCompleted ? (
                        <FiCheckCircle
                          size={22}
                          className="text-emerald-500 checkbox-visual"
                        />
                      ) : (
                        <FiCircle
                          size={22}
                          className="text-surface-300 hover:text-brand-400 transition-colors"
                        />
                      )}
                    </button>
                    {/* Mobile problem title */}
                    <span className="sm:hidden font-medium text-surface-800 text-sm">
                      {problem.title}
                    </span>
                  </div>

                  {/* Title (desktop) */}
                  <div className="hidden sm:block">
                    <span
                      className={`font-medium text-sm transition-colors ${
                        isCompleted
                          ? 'text-surface-700 line-through decoration-emerald-400'
                          : 'text-surface-800'
                      }`}
                    >
                      {problem.title}
                    </span>
                  </div>

                  {/* Difficulty */}
                  <div>
                    <span
                      className={
                        problem.difficulty === 'Easy'
                          ? 'badge-easy'
                          : problem.difficulty === 'Medium'
                          ? 'badge-medium'
                          : 'badge-hard'
                      }
                    >
                      {problem.difficulty}
                    </span>
                  </div>

                  {/* Resource links */}
                  <div className="flex items-center gap-2 justify-start sm:justify-center">
                    {problem.youtubeLink && (
                      <a
                        href={problem.youtubeLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="YouTube Tutorial"
                        className="link-icon hover:!bg-red-50 hover:!text-red-600"
                      >
                        <FiYoutube size={16} />
                      </a>
                    )}
                    {problem.leetcodeLink && (
                      <a
                        href={problem.leetcodeLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="LeetCode Problem"
                        className="link-icon hover:!bg-amber-50 hover:!text-amber-600"
                      >
                        <SiLeetcode size={14} />
                      </a>
                    )}
                    {problem.codeforcesLink && (
                      <a
                        href={problem.codeforcesLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Codeforces Problem"
                        className="link-icon hover:!bg-blue-50 hover:!text-blue-600"
                      >
                        <SiCodeforces size={14} />
                      </a>
                    )}
                    {problem.articleLink && (
                      <a
                        href={problem.articleLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Article / Theory"
                        className="link-icon hover:!bg-teal-50 hover:!text-teal-600"
                      >
                        <FiBookOpen size={16} />
                      </a>
                    )}
                    {!problem.youtubeLink &&
                      !problem.leetcodeLink &&
                      !problem.codeforcesLink &&
                      !problem.articleLink && (
                        <span className="text-xs text-surface-300 italic">No links</span>
                      )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default TopicPage;
