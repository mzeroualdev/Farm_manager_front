import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Milk, Utensils, Beef, Menu } from 'lucide-react';
import clsx from 'clsx';

const SidebarItem = ({ to, icon: Icon, label }: { to: string; icon: any; label: string }) => {
    const location = useLocation();
    const isActive = location.pathname === to;

    return (
        <Link
            to={to}
            className={clsx(
                'flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors font-medium',
                isActive
                    ? 'bg-green-100 text-green-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            )}
        >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
        </Link>
    );
};

export const Layout = () => {
    return (
        <div className="flex h-screen bg-gray-50">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
                <div className="p-6 border-b border-gray-100">
                    <div className="flex items-center space-x-2 text-green-700 font-bold text-xl">
                        <Milk className="w-8 h-8" />
                        <span>DairyManager</span>
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-1">
                    <SidebarItem to="/" icon={LayoutDashboard} label="Dashboard" />
                    <SidebarItem to="/cows" icon={Beef} label="Cows" />
                    <SidebarItem to="/milking" icon={Milk} label="Milking Logs" />
                    <SidebarItem to="/nutrition" icon={Utensils} label="Nutrition" />
                </nav>

                <div className="p-4 border-t border-gray-100">
                    <div className="flex items-center space-x-3 text-sm text-gray-500">
                        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold">
                            F
                        </div>
                        <div>
                            <p className="font-medium text-gray-900">Farm Admin</p>
                            <p>admin@farm.com</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Mobile Header (visible only on small screens) */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="bg-white border-b border-gray-200 p-4 md:hidden flex justify-between items-center">
                    <div className="flex items-center space-x-2 text-green-700 font-bold text-xl">
                        <Milk className="w-6 h-6" />
                        <span>DairyManager</span>
                    </div>
                    <button className="p-2 text-gray-600">
                        <Menu className="w-6 h-6" />
                    </button>
                </header>

                {/* Main Content */}
                <main className="flex-1 overflow-auto p-4 md:p-8">
                    <div className="max-w-7xl mx-auto">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};
