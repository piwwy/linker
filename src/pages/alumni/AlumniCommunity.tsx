import React from 'react';
import { MessageSquare, ThumbsUp, Share2, MoreHorizontal, Users } from 'lucide-react';

const AlumniCommunity = () => {
  return (
    <div className="grid lg:grid-cols-4 gap-8 animate-in fade-in">
      
      {/* Left Sidebar: Groups */}
      <div className="hidden lg:block space-y-6">
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
           <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Users className="w-5 h-5"/> Groups</h3>
           <ul className="space-y-3">
              <li className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg -mx-2">
                 <div className="w-8 h-8 rounded bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-700">24</div>
                 <span className="text-sm font-medium text-gray-700">Batch 2024</span>
              </li>
              <li className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg -mx-2">
                 <div className="w-8 h-8 rounded bg-purple-100 flex items-center justify-center text-xs font-bold text-purple-700">IT</div>
                 <span className="text-sm font-medium text-gray-700">Tech Enthusiasts</span>
              </li>
              <li className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg -mx-2">
                 <div className="w-8 h-8 rounded bg-green-100 flex items-center justify-center text-xs font-bold text-green-700">BZ</div>
                 <span className="text-sm font-medium text-gray-700">Business Owners</span>
              </li>
           </ul>
        </div>
      </div>

      {/* Center: Feed */}
      <div className="lg:col-span-2 space-y-6">
         {/* Success Story Highlight */}
         <div className="bg-gradient-to-r from-amber-100 to-orange-50 p-6 rounded-2xl border border-orange-100">
            <span className="text-xs font-bold text-orange-600 uppercase tracking-wide">Success Story</span>
            <h2 className="text-xl font-bold text-gray-900 mt-1 mb-2">From Thesis to Startup: The Story of Mark Santos</h2>
            <p className="text-gray-600 text-sm mb-4">Read how Mark (Batch 2020) turned his capstone project into a million-peso business.</p>
            <button className="text-sm font-bold text-orange-700 hover:underline">Read Full Story</button>
         </div>

         {/* Post Input */}
         <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex gap-4">
            <div className="w-10 h-10 rounded-full bg-gray-200 flex-shrink-0"></div>
            <input type="text" placeholder="Share something with the community..." className="flex-1 bg-gray-50 rounded-full px-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
         </div>

         {/* Sample Post */}
         {[1, 2].map(i => (
            <div key={i} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
               <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-3">
                     <div className="w-10 h-10 rounded-full bg-gray-200"></div>
                     <div>
                        <h4 className="font-bold text-gray-900 text-sm">Jane Doe</h4>
                        <p className="text-xs text-gray-500">2 hours ago • Batch 2021</p>
                     </div>
                  </div>
                  <button><MoreHorizontal className="w-5 h-5 text-gray-400"/></button>
               </div>
               <p className="text-gray-700 text-sm mb-4">Just got promoted to Senior Developer! Thanks to the mentorship program here. #Grateful #LinkerAlumni</p>
               <div className="flex items-center gap-6 pt-4 border-t border-gray-100">
                  <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 font-medium"><ThumbsUp className="w-4 h-4"/> Like</button>
                  <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 font-medium"><MessageSquare className="w-4 h-4"/> Comment</button>
                  <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 font-medium ml-auto"><Share2 className="w-4 h-4"/> Share</button>
               </div>
            </div>
         ))}
      </div>

      {/* Right Sidebar: News */}
      <div className="hidden lg:block space-y-6">
         <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
            <h3 className="font-bold text-gray-800 mb-4">School News</h3>
            <div className="space-y-4">
               {[1, 2, 3].map(i => (
                  <div key={i} className="group cursor-pointer">
                     <p className="text-xs text-gray-400 mb-1">Jan 20, 2026</p>
                     <h4 className="text-sm font-bold text-gray-800 group-hover:text-blue-600 transition-colors">Linker College ranks Top 5 in Regional Board Exams</h4>
                  </div>
               ))}
            </div>
         </div>
      </div>

    </div>
  );
};

export default AlumniCommunity;