import MainLayout from '@/layouts/MainLayout';
import { Head, usePage, router } from '@inertiajs/react';
import { useWorkspace } from '@/context/WorkspaceContext';
import UserProfileLink from '@/components/UserProfileLink';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  FolderOpen,
  CheckSquare,
  TrendingUp,
  Plus,
  MessageSquare,
  Star,
  Users,
  AlertTriangle,
  Calendar,
  ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

// Fade-in animation wrapper
const FadeIn = ({ children, delay = 0, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay, ease: 'easeOut' }}
    className={className}
  >
    {children}
  </motion.div>
);

// Progress Ring Component
const ProgressRing = ({ progress, size = 60, strokeWidth = 4 }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg
        className="transform -rotate-90"
        width={size}
        height={size}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-white/10"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="text-indigo-500 transition-all duration-300 ease-in-out"
          style={{ filter: 'drop-shadow(0 0 6px rgba(99,102,241,0.5))' }}
        />
      </svg>
      <span className="absolute text-sm font-semibold text-white">{progress}%</span>
    </div>
  );
};

// Helper function for status colors — dark glassmorphism
const getStatusColor = (status) => {
  const colors = {
    'planning': 'bg-white/10 text-white/60 border-0',
    'active': 'bg-indigo-500/15 text-indigo-400 border-0',
    'on_hold': 'bg-amber-500/15 text-amber-400 border-0',
    'completed': 'bg-emerald-500/15 text-emerald-400 border-0',
    'archived': 'bg-red-500/10 text-red-400 border-0',
  };
  return colors[status] || colors.planning;
};

export default function Dashboard() {
  const { props } = usePage();
  const { hasPermission: workspaceHasPermission } = useWorkspace();

  // Get real data from backend
  const recentProjects = props.recentProjects || [];
  const recentTasks = props.recentTasks || [];
  const recentComments = props.recentComments || [];
  const workspaceMembers = props.workspaceMembers || [];
  const userPermissions = props.userPermissions || {};
  const statistics = props.statistics || {
    total_projects: 0,
    total_tasks: 0,
    total_comments: 0,
    completed_tasks: 0,
  };

  const taskProgress = statistics.progress_percentage || 0;
  const userRole = props.auth?.user_role || 'member';

  // Helper function to check if user has specific permission
  const hasDashboardPermission = (permission) => {
    return userPermissions[permission] === true;
  };

  return (
    <MainLayout title="Dashboard">
      <Head title="Dashboard - CollabTool" />

      <div className="space-y-6">
        {/* Header */}
        <FadeIn>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl font-bold text-white">Dashboard</h1>
                {/* Role Badge */}
                <Badge className={`text-xs font-medium ${userRole === 'admin' ? 'bg-indigo-500/15 text-indigo-400' :
                  userRole === 'client' ? 'bg-blue-500/15 text-blue-400' :
                    'bg-emerald-500/15 text-emerald-400'
                  }`}>
                  {userRole === 'admin' ? 'Administrator' :
                    userRole === 'client' ? 'Client' :
                      'Team Member'}
                </Badge>
              </div>
              <p className="text-sm text-white/50">
                Welcome back! Here's what's happening in your workspace.
                {!hasDashboardPermission('view_all_projects') && (
                  <span className="ml-2 text-amber-400/80">
                    (Showing only your assigned projects and tasks)
                  </span>
                )}
              </p>
            </div>
            {hasDashboardPermission('create_projects') && (
              <Button onClick={() => router.visit('/projects/create')} className="bg-indigo-600 text-white hover:bg-indigo-500 border-0 hover:scale-[1.02] transition-all hover:shadow-[0_0_20px_rgba(99,102,241,0.4)]">
                <Plus className="h-4 w-4 mr-2" />
                New Project
              </Button>
            )}
          </div>
        </FadeIn>

        {/* Workspace Members Section (Admin & Client only) */}
        {hasDashboardPermission('view_workspace_members') && workspaceMembers.length > 0 && (
          <FadeIn delay={0.05}>
            <Card className="bg-white/5 backdrop-blur-md border border-white/10">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-indigo-400" />
                  <CardTitle className="text-base font-semibold text-white">Workspace Members</CardTitle>
                  <Badge variant="secondary" className="bg-white/10 text-white/60">{workspaceMembers.length} members</Badge>
                </div>
                <CardDescription className="text-white/40">
                  People collaborating in this workspace
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {workspaceMembers.slice(0, 6).map((member) => (
                    <UserProfileLink key={member.id} userId={member.id} className="w-full">
                      <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg border border-white/10 hover:border-indigo-500/30 hover:bg-white/8 transition-all duration-200 w-full">
                        <Avatar className="h-10 w-10 border border-white/10">
                          <AvatarImage src={member.avatar} alt={member.name} />
                          <AvatarFallback className="bg-indigo-600 text-white text-xs">
                            {member.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm text-white">{member.name}</p>
                          <p className="text-xs text-white/40">{member.email}</p>
                        </div>
                        <Badge className={`text-xs ${member.workspace_role === 'admin' ? 'bg-indigo-500/15 text-indigo-400' :
                          member.workspace_role === 'client' ? 'bg-blue-500/15 text-blue-400' :
                            'bg-emerald-500/15 text-emerald-400'
                          }`}>
                          {member.workspace_role === 'admin' ? 'Admin' :
                            member.workspace_role === 'client' ? 'Client' :
                              'Member'}
                        </Badge>
                      </div>
                    </UserProfileLink>
                  ))}
                  {workspaceMembers.length > 6 && (
                    <div className="flex items-center justify-center p-3 bg-white/5 rounded-lg border border-white/10">
                      <span className="text-sm text-white/50">+{workspaceMembers.length - 6} more members</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </FadeIn>
        )}

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <FadeIn delay={0.1}>
            <Card className="bg-white/5 backdrop-blur-md border border-white/10 hover:border-indigo-500/30 transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-white/60">Total Projects</CardTitle>
                <div className="h-9 w-9 bg-indigo-500/15 rounded-lg flex items-center justify-center">
                  <FolderOpen className="h-4 w-4 text-indigo-400" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white">{statistics.total_projects}</div>
                <p className="text-xs text-white/40 mt-1">
                  Active projects
                </p>
              </CardContent>
            </Card>
          </FadeIn>

          <FadeIn delay={0.15}>
            <Card className="bg-white/5 backdrop-blur-md border border-white/10 hover:border-emerald-500/30 transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-white/60">Total Tasks</CardTitle>
                <div className="h-9 w-9 bg-emerald-500/15 rounded-lg flex items-center justify-center">
                  <CheckSquare className="h-4 w-4 text-emerald-400" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white">{statistics.total_tasks}</div>
                <div className="text-xs text-white/40 mt-1">
                  {statistics.completed_tasks} completed
                </div>
              </CardContent>
            </Card>
          </FadeIn>

          <FadeIn delay={0.2}>
            <Card className="bg-white/5 backdrop-blur-md border border-white/10 hover:border-indigo-500/30 transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-white/60">Task Progress</CardTitle>
                <div className="h-9 w-9 bg-indigo-500/15 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-4 w-4 text-indigo-400" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <ProgressRing progress={taskProgress} />
                  <p className="text-xs text-white/40 mt-1">
                    {statistics.completed_tasks} of {statistics.total_tasks} tasks completed
                  </p>
                </div>
              </CardContent>
            </Card>
          </FadeIn>
        </div>

        {/* Overdue Items Compact Card */}
        <FadeIn delay={0.25}>
          <Card className="bg-white/5 backdrop-blur-md border border-white/10">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-400" />
                  <CardTitle className="text-base font-semibold text-white">Overdue Items</CardTitle>
                </div>
                <Badge variant="destructive" className="text-xs bg-red-500/20 text-red-400 border-red-500/30">
                  {(props.overdueTasks?.length || 0) + (props.overdueProjects?.length || 0)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3">
                {/* Overdue Tasks */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="h-3 w-3 text-red-400" />
                    <h4 className="text-sm font-medium text-red-400">Tasks</h4>
                    {props.overdueTasks && props.overdueTasks.length > 0 && (
                      <Badge variant="destructive" className="text-xs h-5 px-1.5 bg-red-500/20 text-red-400 border-red-500/30">
                        {props.overdueTasks.length}
                      </Badge>
                    )}
                  </div>
                  {props.overdueTasks && props.overdueTasks.length > 0 ? (
                    <div className="space-y-1">
                      {props.overdueTasks.slice(0, 3).map((task) => (
                        <div key={task.id} className="flex items-center justify-between p-2 bg-red-500/10 border border-red-500/20 rounded-lg hover:bg-red-500/15 transition-colors cursor-pointer text-xs"
                          onClick={() => router.visit(`/projects/${task.project_id}/tasks`)}>
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <div className="h-1.5 w-1.5 rounded-full bg-red-400 flex-shrink-0 shadow-[0_0_4px_rgba(239,68,68,0.6)]" />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-white truncate">{task.name}</p>
                              <p className="text-white/40 truncate">{task.project?.name}</p>
                            </div>
                          </div>
                          <Badge variant="outline" className="text-red-400 border-red-500/30 text-xs h-5 px-1.5">
                            {task.status}
                          </Badge>
                        </div>
                      ))}
                      {props.overdueTasks.length > 3 && (
                        <p className="text-xs text-white/40 text-center">
                          +{props.overdueTasks.length - 3} more
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-3 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                      <CheckSquare className="h-4 w-4 text-emerald-400 mx-auto mb-1" />
                      <p className="text-xs text-emerald-400 font-medium">None overdue</p>
                    </div>
                  )}
                </div>

                {/* Overdue Projects */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <FolderOpen className="h-3 w-3 text-red-400" />
                    <h4 className="text-sm font-medium text-red-400">Projects</h4>
                    {props.overdueProjects && props.overdueProjects.length > 0 && (
                      <Badge variant="destructive" className="text-xs h-5 px-1.5 bg-red-500/20 text-red-400 border-red-500/30">
                        {props.overdueProjects.length}
                      </Badge>
                    )}
                  </div>
                  {props.overdueProjects && props.overdueProjects.length > 0 ? (
                    <div className="space-y-1">
                      {props.overdueProjects.slice(0, 2).map((project) => (
                        <div key={project.id} className="flex items-center justify-between p-2 bg-red-500/10 border border-red-500/20 rounded-lg hover:bg-red-500/15 transition-colors cursor-pointer text-xs"
                          onClick={() => router.visit(`/projects/${project.id}`)}>
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <div className="h-1.5 w-1.5 rounded-full bg-red-400 flex-shrink-0 shadow-[0_0_4px_rgba(239,68,68,0.6)]" />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-white truncate">{project.name}</p>
                              <p className="text-white/40 truncate">{project.client_company?.name || 'No client'}</p>
                            </div>
                          </div>
                          <Badge variant="outline" className="text-red-400 border-red-500/30 text-xs h-5 px-1.5">
                            {project.status}
                          </Badge>
                        </div>
                      ))}
                      {props.overdueProjects.length > 2 && (
                        <p className="text-xs text-white/40 text-center">
                          +{props.overdueProjects.length - 2} more
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-3 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                      <FolderOpen className="h-4 w-4 text-emerald-400 mx-auto mb-1" />
                      <p className="text-xs text-emerald-400 font-medium">None overdue</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </FadeIn>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Projects */}
          <FadeIn delay={0.3} className="lg:col-span-2">
            <Card className="bg-white/5 backdrop-blur-md border border-white/10">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <FolderOpen className="h-5 w-5 text-indigo-400" />
                  <CardTitle className="text-base font-semibold text-white">Recent Projects</CardTitle>
                </div>
                <CardDescription className="text-white/40">
                  Your latest project activity
                </CardDescription>
              </CardHeader>
              <CardContent>
                {recentProjects.length > 0 ? (
                  <div className="space-y-3">
                    {recentProjects.map((project, index) => {
                      const statusConfig = {
                        planning: { color: 'bg-white/10 text-white/60', label: 'Planning' },
                        active: { color: 'bg-indigo-500/15 text-indigo-400', label: 'In Progress' },
                        on_hold: { color: 'bg-amber-500/15 text-amber-400', label: 'On Hold' },
                        completed: { color: 'bg-emerald-500/15 text-emerald-400', label: 'Completed' },
                        archived: { color: 'bg-white/10 text-white/50', label: 'Archived' },
                      };
                      const status = statusConfig[project.status] || statusConfig.active;

                      return (
                        <div
                          key={project.id}
                          className="group flex items-center justify-between p-3.5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/8 hover:border-indigo-500/30 hover:shadow-[0_4px_15px_rgba(99,102,241,0.1)] transition-all duration-300 cursor-pointer"
                          onClick={() => router.visit(`/projects/${project.id}`)}
                        >
                          <div className="flex items-center gap-3.5">
                            <div className="h-10 w-10 bg-indigo-500/15 text-indigo-400 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-sm">
                              <FolderOpen className="h-5 w-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-sm text-white group-hover:text-indigo-400 transition-colors truncate">
                                {project.name}
                              </p>
                              <p className="text-xs text-white/40 font-medium truncate">
                                {project.client_company?.name || 'Internal Project'}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 flex-shrink-0">
                            <span className={cn("inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider", status.color)}>
                              {status.label}
                            </span>
                            <ArrowRight className="h-4 w-4 text-white/20 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FolderOpen className="h-12 w-12 text-white/20 mx-auto mb-4" />
                    <h3 className="text-base font-medium text-white mb-2">
                      {userRole === 'member' ? 'No Assigned Projects' : 'No Projects Yet'}
                    </h3>
                    <p className="text-white/50 mb-4 text-sm">
                      {userRole === 'member'
                        ? "You haven't been assigned to any projects yet. Contact your workspace admin to get started."
                        : "Projects will appear here once created"
                      }
                    </p>
                    {userRole === 'admin' && hasDashboardPermission('create_projects') && (
                      <Button onClick={() => router.visit('/projects/create')} className="bg-indigo-600 text-white hover:bg-indigo-500 hover:scale-[1.02] transition-all hover:shadow-[0_0_20px_rgba(99,102,241,0.4)]">
                        <Plus className="h-4 w-4 mr-2" />
                        Create Your First Project
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </FadeIn>

          {/* Recent Tasks */}
          <FadeIn delay={0.35}>
            <Card className="bg-white/5 backdrop-blur-md border border-white/10">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <CheckSquare className="h-5 w-5 text-emerald-400" />
                  <CardTitle className="text-base font-semibold text-white">Recent Tasks</CardTitle>
                </div>
                <CardDescription className="text-white/40">
                  Tasks assigned to you
                </CardDescription>
              </CardHeader>
              <CardContent>
                {recentTasks.length > 0 ? (
                  <div className="space-y-2">
                    {recentTasks.map((task, index) => (
                      <div key={task.id} className="flex items-center justify-between p-3 border border-white/10 rounded-lg hover:bg-white/5 hover:border-indigo-500/20 transition-all duration-200 cursor-pointer"
                        onClick={() => router.visit(`/projects/${task.project_id}/tasks`)}>
                        <div className="flex items-center gap-3">
                          <div className={`h-2 w-2 rounded-full ${task.completed_at ? 'bg-emerald-400 shadow-[0_0_4px_rgba(16,185,129,0.6)]' :
                            task.status === 'in_progress' ? 'bg-indigo-400 shadow-[0_0_4px_rgba(99,102,241,0.6)]' :
                              'bg-white/30'
                            }`} />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm text-white">{task.name}</p>
                            <p className="text-xs text-white/40">{task.project?.name}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-white/50 border-white/10 text-xs">{task.status}</Badge>
                          {task.priority && (
                            <Badge variant="outline" className="text-white/50 border-white/10 text-xs">{task.priority}</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <CheckSquare className="h-12 w-12 text-white/20 mx-auto mb-4" />
                    <h3 className="text-base font-medium text-white mb-2">
                      {userRole === 'member' ? 'No Tasks in Your Projects' : 'No Tasks Yet'}
                    </h3>
                    <p className="text-white/50 mb-4 text-sm">
                      {userRole === 'member'
                        ? "Tasks from your assigned projects will appear here"
                        : "Tasks will appear here once created"
                      }
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </FadeIn>

          {/* Recent Comments */}
          <FadeIn delay={0.4}>
            <Card className="bg-white/5 backdrop-blur-md border border-white/10">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-amber-400" />
                  <CardTitle className="text-base font-semibold text-white">Recent Comments</CardTitle>
                </div>
                <CardDescription className="text-white/40">
                  Latest activity on your projects
                </CardDescription>
              </CardHeader>
              <CardContent>
                {recentComments.length > 0 ? (
                  <div className="space-y-2">
                    {recentComments.map((comment, index) => (
                      <div key={comment.id} className="flex items-start gap-3 p-3 bg-white/5 rounded-lg border border-white/10 hover:border-indigo-500/20 transition-all duration-200">
                        <Avatar className="h-8 w-8 border border-white/10">
                          <AvatarImage src={comment.user?.avatar_url} alt={comment.user?.name} />
                          <AvatarFallback className="bg-indigo-600 text-white text-xs">
                            {comment.user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white">{comment.user?.name || 'Unknown'}</p>
                          <p className="text-xs text-white/50">{comment.body}</p>
                          <p className="text-xs text-white/30">{comment.task?.name || 'Unknown'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <MessageSquare className="h-12 w-12 text-white/20 mx-auto mb-4" />
                    <h3 className="text-base font-medium text-white mb-2">
                      {userRole === 'member' ? 'No Comments in Your Projects' : 'No Comments Yet'}
                    </h3>
                    <p className="text-white/50 text-sm">
                      {userRole === 'member'
                        ? "Comments from your assigned projects will appear here"
                        : "Comments will appear here once activity happens"
                      }
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </FadeIn>
        </div>
      </div>
    </MainLayout >
  );
}
