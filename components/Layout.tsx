import React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Home, ClipboardList, Stethoscope, Settings, PlusCircle } from 'lucide-react';

const Layout: React.FC = () => {
  const location = useLocation();
  const isAddModal = location.hash === '#add';

  const navClasses = ({ isActive }: { isActive: boolean }) =>
    `flex flex-col items-center justify-center w-full h-full text-xs font-medium ${
      isActive ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
    }`;

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white shadow-sm px-4 py-3 flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-800 flex items-center">
          <span className="text-blue-600 mr-2">🐮</span> WagyuMate
        </h1>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20 no-scrollbar">
        <div className="max-w-3xl mx-auto p-4">
            <Outlet />
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 h-16 pb-safe z-30">
        <div className="flex justify-around items-center h-full max-w-3xl mx-auto">
          <NavLink to="/" className={navClasses}>
            <Home size={24} className="mb-1" />
            ホーム
          </NavLink>
          <NavLink to="/cattle" className={navClasses}>
            <ClipboardList size={24} className="mb-1" />
            台帳
          </NavLink>
          {/* Central Add Button Action */}
          <NavLink to="/add" className="flex flex-col items-center justify-center -mt-6">
             <div className="bg-blue-600 rounded-full p-3 shadow-lg text-white">
                <PlusCircle size={32} />
             </div>
             <span className="text-xs font-medium text-gray-500 mt-1">登録</span>
          </NavLink>
          <NavLink to="/health" className={navClasses}>
            <Stethoscope size={24} className="mb-1" />
            健康管理
          </NavLink>
          <NavLink to="/settings" className={navClasses}>
            <Settings size={24} className="mb-1" />
            設定
          </NavLink>
        </div>
      </nav>
    </div>
  );
};

export default Layout;