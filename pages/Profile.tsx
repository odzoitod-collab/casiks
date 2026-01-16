
import React from 'react';
import { useApp } from '../context/AppContext';
import { HelpCircle, Award, Zap, ChevronRight, Loader2 } from 'lucide-react';

const Profile: React.FC = () => {
  const { user, isLoading } = useApp();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-500">
        Не удалось загрузить профиль
      </div>
    );
  }

  return (
    <div className="pb-24 pt-6 px-4">
      {/* Profile Header */}
      <div className="flex flex-col items-center mb-8 relative">
        <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-violet-600/20 to-transparent -z-10 blur-3xl" />
        
        <div className="relative mb-4">
             <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-white/20 shadow-2xl shadow-violet-500/20">
                <img src={user.photoUrl} alt="Profile" className="w-full h-full object-cover" />
            </div>
            <div className="absolute -bottom-2 -right-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-xs font-bold px-3 py-1 rounded-full border-4 border-[#09090b] shadow-lg">
                Ур. {user.vipLevel}
            </div>
        </div>
        
        <h2 className="text-2xl font-bold text-white">{user.firstName}</h2>
        <p className="text-zinc-500 text-sm font-medium mt-1">
            {user.username}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 mb-8">
        <div className="bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/5">
            <div className="flex items-center gap-2 text-violet-400 mb-2">
                <Award size={18} /> <span className="text-[10px] font-bold uppercase tracking-wider">Баланс</span>
            </div>
            <p className="text-2xl font-bold text-white tracking-tight">{user.balance.toFixed(0)}₽</p>
        </div>
        <div className="bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/5">
             <div className="flex items-center gap-2 text-fuchsia-400 mb-2">
                <Zap size={18} /> <span className="text-[10px] font-bold uppercase tracking-wider">ID</span>
            </div>
            <p className="text-lg font-bold text-white tracking-tight">{user.id}</p>
        </div>
      </div>

      {/* Menu List */}
      <div className="space-y-3">
        {[
            { icon: HelpCircle, label: 'Поддержка', color: 'text-blue-400', bg: 'bg-blue-500/10' }
        ].map((item, i) => (
            <button key={i} className="w-full bg-[#121215] border border-white/5 hover:bg-white/5 hover:border-white/10 p-4 rounded-2xl flex items-center justify-between transition-all group">
                <div className="flex items-center gap-4">
                    <div className={`p-2.5 rounded-xl ${item.bg} ${item.color} group-hover:scale-110 transition-transform`}>
                        <item.icon size={20} />
                    </div>
                    <span className="font-bold text-white/90">{item.label}</span>
                </div>
                <div className="flex items-center gap-2">
                    <ChevronRight size={18} className="text-zinc-600 group-hover:text-white transition-colors" />
                </div>
            </button>
        ))}
      </div>
    </div>
  );
};

export default Profile;
