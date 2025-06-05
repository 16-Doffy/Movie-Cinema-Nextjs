// "use client";

// import { useState } from 'react';
// import Link from 'next/link';

// interface Member {
//   id: string;
//   username: string;
//   fullName: string;
//   email: string;
//   phone: string;
//   registrationDate: string;
//   status: 'active' | 'inactive';
// }

// export default function UserManagementPage() {
//   const [members, setMembers] = useState<Member[]>([
//     {
//       id: '1',
//       username: 'johndoe',
//       fullName: 'John Doe',
//       email: 'john8386@gmail.com',
//       phone: '+84 123-456-789',
//       registrationDate: '01-01-2003',
//       status: 'active'
//     },
//     {
//       id: '2',
//       username: 'pipikay123',
//       fullName: 'PiPiKay',
//       email: 'ppk123@gmail.com',
//       phone: '+84 123-456-789',
//       registrationDate: '01-01-2003',
//       status: 'active'
//     },
//     // Add more sample data as needed
//   ]);

//   const formatDate = (dateString: string) => {
//     const date = new Date(dateString.split('/').reverse().join('-'));
//     return date.toLocaleDateString('en-GB', {
//       day: '2-digit',
//       month: '2-digit',
//       year: 'numeric'
//     });
//   };

//   return (
//     <div className="space-y-8 p-8">
//       <div className="flex justify-between items-center">
//         <div>
//           <h1 className="text-3xl font-bold text-gray-100">User Management</h1>
//           <p className="mt-2 text-gray-400">
//             Manage user accounts, permissions, and membership details.
//           </p>
//         </div>
//         <div className="flex gap-4">
//           <Link 
//             href="/admin/employee"
//             className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
//           >
//             Employee Management
//           </Link>
//           <Link 
//             href="/admin/tickets"
//             className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
//           >
//             Ticket Management
//           </Link>
//         </div>
//       </div>
      
//       <div className="bg-gray-800 rounded-lg shadow-lg border border-gray-700 overflow-hidden">
//         {members.length === 0 ? (
//           <div className="text-center p-8">
//             <h3 className="text-xl font-medium text-gray-300">Empty list!</h3>
//             <p className="text-gray-400 mt-2">
//               No registered members found in the system.
//             </p>
//           </div>
//         ) : (
//           <div className="overflow-x-auto">
//             <table className="w-full">
//               <thead className="bg-gray-900">
//                 <tr>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Member</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Contact</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Registration Date</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-gray-700">
//                 {members.map((member) => (
//                   <tr key={member.id} className="hover:bg-gray-700">
//                     <td className="px-6 py-4 whitespace-nowrap">
//                       <div className="flex items-center">
//                         <div>
//                           <div className="text-sm font-medium text-gray-100">{member.fullName}</div>
//                           <div className="text-sm text-gray-400">@{member.username}</div>
//                         </div>
//                       </div>
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap">
//                       <div className="text-sm text-gray-100">{member.email}</div>
//                       <div className="text-sm text-gray-400">{member.phone}</div>
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap">
//                       <div className="text-sm text-gray-100">{formatDate(member.registrationDate)}</div>
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap">
//                       <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
//                         member.status === 'active' 
//                           ? 'bg-green-100 text-green-800' 
//                           : 'bg-red-100 text-red-800'
//                       }`}>
//                         {member.status}
//                       </span>
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
//                       <div className="flex gap-3">
//                         <Link 
//                           href={`/admin/users/edit/${member.id}`}
//                           className="text-indigo-400 hover:text-indigo-300"
//                         >
//                           Edit
//                         </Link>
//                         <button 
//                           onClick={() => console.log('View tickets for:', member.id)}
//                           className="text-blue-400 hover:text-blue-300"
//                         >
//                           Tickets
//                         </button>
//                         <button 
//                           onClick={() => console.log('Toggle status for:', member.id)}
//                           className="text-yellow-400 hover:text-yellow-300"
//                         >
//                           Toggle Status
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }