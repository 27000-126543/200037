import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, User, Lock, Eye, EyeOff } from 'lucide-react';
import type { UserRole } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { getRoleLabel, getRoleDashboardRoute } from '@/utils/helpers';

const roles: UserRole[] = ['policyholder', 'adjuster', 'manager', 'analyst', 'finance'];

const roleDemoAccounts: Record<UserRole, { username: string; password: string }> = {
  policyholder: { username: 'zhang_san', password: '123456' },
  adjuster: { username: 'adjuster_01', password: '123456' },
  manager: { username: 'manager_01', password: '123456' },
  analyst: { username: 'analyst_01', password: '123456' },
  finance: { username: 'finance_01', password: '123456' },
};

export default function Login() {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuthStore();

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setUsername(roleDemoAccounts[role].username);
    setPassword(roleDemoAccounts[role].password);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) {
      setError('请选择登录角色');
      return;
    }
    if (!username || !password) {
      setError('请输入用户名和密码');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const success = await login(username, password);
      if (success) {
        navigate(getRoleDashboardRoute(selectedRole));
      } else {
        setError('用户名或密码错误');
      }
    } catch {
      setError('登录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-700 via-primary-600 to-primary-800 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-500 rounded-full opacity-20 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary-400 rounded-full opacity-20 blur-3xl" />
      </div>

      <div className="relative w-full max-w-4xl">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="grid md:grid-cols-2">
            <div className="bg-gradient-to-br from-primary-600 to-primary-800 p-8 text-white">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <Shield className="w-7 h-7" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold">车险理赔系统</h1>
                  <p className="text-primary-200 text-sm">智能理赔 · 高效审核</p>
                </div>
              </div>

              <h2 className="text-3xl font-bold mb-4">欢迎回来</h2>
              <p className="text-primary-100 mb-8">
                全流程车险理赔与反欺诈审核平台，为您提供专业、高效的理赔服务。
              </p>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                    <span className="text-sm">✓</span>
                  </div>
                  <span className="text-primary-100">在线快速报案</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                    <span className="text-sm">✓</span>
                  </div>
                  <span className="text-primary-100">智能反欺诈检测</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                    <span className="text-sm">✓</span>
                  </div>
                  <span className="text-primary-100">实时进度追踪</span>
                </div>
              </div>
            </div>

            <div className="p-8">
              <h3 className="text-xl font-semibold text-gray-800 mb-6">登录账户</h3>

              <div className="mb-6">
                <label className="label mb-3">选择角色</label>
                <div className="grid grid-cols-2 gap-2">
                  {roles.map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => handleRoleSelect(role)}
                      className={`p-3 rounded-lg border-2 text-sm font-medium transition-all ${
                        selectedRole === role
                          ? 'border-primary-500 bg-primary-50 text-primary-600'
                          : 'border-gray-200 hover:border-gray-300 text-gray-600'
                      }`}
                    >
                      {getRoleLabel(role)}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="label">用户名</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="input-field pl-10"
                      placeholder="请输入用户名"
                    />
                  </div>
                </div>

                <div>
                  <label className="label">密码</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="input-field pl-10 pr-10"
                      placeholder="请输入密码"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="bg-danger-50 text-danger-600 px-4 py-2 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? '登录中...' : '登 录'}
                </button>
              </form>

              <p className="text-center text-sm text-gray-500 mt-6">
                提示：选择角色后将自动填充演示账号
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
