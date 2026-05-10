import type { AppMode } from '../types/app';

interface AppShellNavProps {
  activeMode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

const modeOptions: Array<{ id: AppMode; label: string; icon: string }> = [
  { id: 'test', label: '测试页', icon: '🧪' },
  { id: 'student', label: '学生端', icon: '🧒' },
  { id: 'teacher', label: '教师端', icon: '🧑‍🏫' },
  { id: 'parent', label: '家长端', icon: '👨‍👩‍👧' },
  { id: 'admin', label: '管理端', icon: '🧩' },
];

export function AppShellNav({ activeMode, onModeChange }: AppShellNavProps) {
  return (
    <nav className="app-shell-nav panel-card">
      <div className="panel-head compact">
        <h2>EduPlay AI 多端入口</h2>
        <span>当前正在搭建统一骨架</span>
      </div>
      <div className="subject-row">
        {modeOptions.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`subject-pill ${activeMode === option.id ? 'active' : ''}`}
            onClick={() => onModeChange(option.id)}
          >
            {option.icon} {option.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
