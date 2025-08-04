import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function JobCard({ job }) {
  const { user } = useAuth();
  const matchScore = calculateMatchScore(job); // AI matching function

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 border border-gray-100">
      <div className="p-6">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-1">{job.title}</h3>
            <p className="text-gray-600 mb-2">{job.company}</p>
          </div>
          <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
            ${job.salary.toLocaleString()}
          </span>
        </div>
        
        <p className="text-gray-700 mt-3 mb-4 line-clamp-3">{job.description}</p>
        
        <div className="flex flex-wrap gap-2 mb-4">
          {job.skills.slice(0, 5).map(skill => (
            <span key={skill} className="px-2 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded-full">
              {skill}
            </span>
          ))}
        </div>

        {matchScore > 0 && (
          <div className="mb-4">
            <div className="flex items-center">
              <span className="text-sm font-medium text-gray-700 mr-2">Match Score:</span>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className={`h-2.5 rounded-full ${matchScore > 70 ? 'bg-green-500' : matchScore > 40 ? 'bg-yellow-500' : 'bg-red-500'}`} 
                  style={{ width: `${matchScore}%` }}
                ></div>
              </div>
              <span className="text-sm font-medium text-gray-700 ml-2">{matchScore}%</span>
            </div>
          </div>
        )}

        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-500">{new Date(job.createdAt).toLocaleDateString()}</span>
          <Link
            to={user ? `/jobs/${job._id}` : '/login'}
            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-md font-medium hover:from-blue-600 hover:to-purple-700 transition-all duration-300"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}

function calculateMatchScore(job) {
  // This would be replaced with actual AI matching logic
  // For demo purposes, returning a random score
  return Math.floor(Math.random() * 100);
}