import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiChevronRight, FiTrendingUp, FiTarget, FiAward, FiCheckCircle } from 'react-icons/fi';

const API_URL = process.env.REACT_APP_API_URL || '';

const DashboardPage = () => {
  const { user } = useAuth();
  const [topics, setTopics] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [topicsRes, progressRes] = await Promise.all([
          axios.get(`${API_URL}/api/topics`),
          axios.get(`${API_URL}/api/progress`),
        ]);
        setTopics(topicsRes.data);
        setProgress(progressRes.data.completedProblems || []);
      } catch (err) {
        toast.error('Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Calculate stats
  const totalProblems = topics.reduce((sum, t) => sum + t.problems.length, 0);
  const completedCount = progress.length;
  const overallPercent = totalProblems ? Math.round((completedCount / totalProblems) * 100) : 0;

  const getTopicProgress = (topic) => {
    const done = topic.problems.filter((p) => progress.includes(p._id)).length;
    const total = topic.problems.length;
    const percent = total ? Math.round((done / total) * 100) : 0;
    return { done, total, percent };
  };

  const getDifficultyStats = () => {
    let easy = 0, medium = 0, hard = 0;
    let easyDone = 0, mediumDone = 0, hardDone = 0;
    topics.forEach((t) =>
      t.problems.forEach((p) => {
        if (p.difficulty === 'Easy') { easy++; if (progress.includes(p._id)) easyDone++; }
        if (p.difficulty === 'Medium') { medium++; if (progress.includes(p._id)) mediumDone++; }
        if (p.difficulty === 'Hard') { hard++; if (progress.includes(p._id)) hardDone++; }
      })
    );
    return { easy, medium, hard, easyDone, mediumDone, hardDone };
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
          <p className="text-surface-700 text-sm font-medium">Loading your sheet...</p>
        </div>
      </div>
    );
  }

  const diffStats = getDifficultyStats();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="font-display text-3xl font-bold text-surface-800">
          Hello, <span className="text-brand-600">{user?.name?.split(' ')[0]}</span>
        </h1>
        <p className="text-surface-700 mt-1">
          {completedCount === 0
            ? 'Begin your DSA journey — pick a topic and start solving!'
            : `You've solved ${completedCount} of ${totalProblems} problems. Keep going!`}
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10 animate-slide-up">
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center">
              <FiTrendingUp className="text-brand-600" size={20} />
            </div>
            <span className="text-sm font-medium text-surface-700">Overall</span>
          </div>
          <div className="text-2xl font-bold text-surface-800">{overallPercent}%</div>
          <div className="w-full h-2 bg-surface-100 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-brand-500 rounded-full transition-all duration-700 ease-out"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
              <FiCheckCircle className="text-emerald-600" size={20} />
            </div>
            <span className="text-sm font-medium text-surface-700">Easy</span>
          </div>
          <div className="text-2xl font-bold text-surface-800">
            {diffStats.easyDone}<span className="text-base font-normal text-surface-300">/{diffStats.easy}</span>
          </div>
          <div className="w-full h-2 bg-surface-100 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-700"
              style={{ width: `${diffStats.easy ? (diffStats.easyDone / diffStats.easy) * 100 : 0}%` }}
            />
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center">
              <FiTarget className="text-amber-600" size={20} />
            </div>
            <span className="text-sm font-medium text-surface-700">Medium</span>
          </div>
          <div className="text-2xl font-bold text-surface-800">
            {diffStats.mediumDone}<span className="text-base font-normal text-surface-300">/{diffStats.medium}</span>
          </div>
          <div className="w-full h-2 bg-surface-100 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-amber-500 rounded-full transition-all duration-700"
              style={{ width: `${diffStats.medium ? (diffStats.mediumDone / diffStats.medium) * 100 : 0}%` }}
            />
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center">
              <FiAward className="text-rose-600" size={20} />
            </div>
            <span className="text-sm font-medium text-surface-700">Hard</span>
          </div>
          <div className="text-2xl font-bold text-surface-800">
            {diffStats.hardDone}<span className="text-base font-normal text-surface-300">/{diffStats.hard}</span>
          </div>
          <div className="w-full h-2 bg-surface-100 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-rose-500 rounded-full transition-all duration-700"
              style={{ width: `${diffStats.hard ? (diffStats.hardDone / diffStats.hard) * 100 : 0}%` }}
            />
          </div>
        </div>
      </div>

      {/* Topics grid */}
      <h2 className="font-display text-xl font-bold text-surface-800 mb-5">
        Topics
      </h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {topics.map((topic, i) => {
          const tp = getTopicProgress(topic);
          return (
            <Link
              to={`/topic/${topic._id}`}
              key={topic._id}
              className="card card-hover p-5 group"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{topic.icon}</span>
                  <div>
                    <h3 className="font-display font-semibold text-surface-800 group-hover:text-brand-600 transition-colors">
                      {topic.name}
                    </h3>
                    <p className="text-xs text-surface-700 mt-0.5">{topic.problems.length} problems</p>
                  </div>
                </div>
                <FiChevronRight className="text-surface-300 group-hover:text-brand-500 group-hover:translate-x-0.5 transition-all mt-1" />
              </div>

              <p className="text-sm text-surface-700 mb-4 line-clamp-1">{topic.description}</p>

              <div className="flex items-center justify-between">
                <div className="flex-1 mr-4">
                  <div className="w-full h-2 bg-surface-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-500 rounded-full transition-all duration-500"
                      style={{ width: `${tp.percent}%` }}
                    />
                  </div>
                </div>
                <span className="text-xs font-semibold text-surface-700 whitespace-nowrap">
                  {tp.done}/{tp.total}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default DashboardPage;
