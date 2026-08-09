import { useForm, usePage } from '@inertiajs/react';
import { Head, Link, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { useWorkspace } from '@/Context/WorkspaceContext';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  ArrowLeft,
  Briefcase,
  AlertCircle,
  Users,
  UserPlus,
  X,
  Eye
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import ErrorBoundary from '@/components/ErrorBoundary';
import { useState } from 'react';

export default function ProjectCreate() {
  return (
    <ErrorBoundary>
      <ProjectCreateContent />
    </ErrorBoundary>
  );
}

function ProjectCreateContent() {
  const { props } = usePage();
  const { auth } = props;
  const { currentWorkspace, userRole, loading, error, hasPermission } = useWorkspace();
  const [selectedMembers, setSelectedMembers] = useState([]);

  // useForm must be called unconditionally before any early returns.
  // React requires all hooks to run in the same order on every render.
  const { data, setData, post, processing, errors, reset } = useForm({
    name: '',
    description: '',
    status: 'active',
    start_date: new Date().toISOString().split('T')[0],
    due_date: '',
    members: [],
  });

  if (error) {
    return (
      <MainLayout title="Create Project">
        <div className="text-center py-12">
          <div className="mx-auto w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center mb-4 border border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.1)]">
            <AlertCircle className="h-12 w-12 text-red-400 drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
          </div>
          <h3 className="text-lg font-medium text-white mb-2">Workspace Error</h3>
          <p className="text-white/60 mb-4">
            {error.message || 'Failed to load workspace information.'}
          </p>
          <Button onClick={() => window.location.reload()} className="bg-indigo-600 hover:bg-indigo-500 hover:scale-[1.02] text-white transition-all shadow-[0_0_15px_rgba(99,102,241,0.4)]">
            Refresh Page
          </Button>
        </div>
      </MainLayout>
    );
  }

  const submit = (e) => {
    e.preventDefault();
    post('/projects', {
      onSuccess: () => { router.visit('/projects'); },
      onError: (errors) => { console.error('Form errors:', errors); },
    });
  };

  const workspaceUsers = props.workspaceUsers || [];
  const members = workspaceUsers.filter(u => u.workspace_role === 'member' || u.workspace_role === 'admin');

  const addMember = (user) => {
    if (!selectedMembers.find(m => m.id === user.id)) {
      const newMembers = [...selectedMembers, user];
      setSelectedMembers(newMembers);
      setData('members', newMembers.map(u => u.id));
    }
  };

  const removeMember = (userId) => {
    const newMembers = selectedMembers.filter(m => m.id !== userId);
    setSelectedMembers(newMembers);
    setData('members', newMembers.map(u => u.id));
  };

  if (loading) {
    return (
      <MainLayout title="Create Project">
        <div className="max-w-4xl mx-auto">
          <div className="space-y-6">
            <Skeleton className="h-8 w-64 bg-white/10" />
            <Card className="bg-white/5 backdrop-blur-xl border border-white/10 shadow-lg-saas">
              <CardHeader className="border-b border-white/10 bg-white/[0.02]">
                <Skeleton className="h-6 w-48 bg-white/10" />
                <Skeleton className="h-4 w-64 mt-2 bg-white/10" />
              </CardHeader>
              <CardContent className="space-y-6 pt-6">
                <Skeleton className="h-10 w-full bg-white/10" />
                <Skeleton className="h-32 w-full bg-white/10" />
                <div className="grid grid-cols-2 gap-6">
                  <Skeleton className="h-10 w-full bg-white/10" />
                  <Skeleton className="h-10 w-full bg-white/10" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!currentWorkspace) {
    return (
      <MainLayout title="Create Project">
        <div className="text-center py-12 bg-white/5 border border-white/10 rounded-2xl max-w-lg mx-auto backdrop-blur-md">
          <div className="mx-auto w-24 h-24 bg-white/10 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-black/20">
            <Briefcase className="h-12 w-12 text-white/40 drop-shadow-sm" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No Workspace Selected</h3>
          <p className="text-white/60">Please select a workspace to create projects.</p>
        </div>
      </MainLayout>
    );
  }

  if (!hasPermission('create_projects')) {
    return (
      <MainLayout title="Create Project">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md">
            <div className="mx-auto w-24 h-24 bg-amber-500/10 rounded-full flex items-center justify-center mb-6 border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)]">
              <AlertCircle className="h-12 w-12 text-amber-500 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Access Denied</h3>
            <p className="text-white/60 mb-6 font-medium">Only workspace admins can create projects.</p>
            <Button onClick={() => router.visit('/projects')} className="bg-indigo-600 hover:bg-indigo-500 hover:scale-[1.02] text-white transition-all shadow-[0_0_15px_rgba(99,102,241,0.4)]">
              Back to Projects
            </Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="Create Project">
      <Head title="Create Project - CollabTool" />

      <div className="max-w-4xl mx-auto">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md shadow-lg-saas relative overflow-hidden">
            {/* Soft background glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none" />

            <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.4)] flex-shrink-0 z-10 border border-white/20">
              <Briefcase className="h-6 w-6 text-white drop-shadow-md" />
            </div>

            <div className="flex-1 z-10">
              <div className="flex items-center gap-3 mb-1">
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  <ArrowLeft className="h-3 w-3" />
                  Back to Projects
                </Link>
                <div className="h-1 w-1 rounded-full bg-white/20" />
                <span className="text-xs font-medium text-white/40 uppercase tracking-wider">in {currentWorkspace.name}</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white drop-shadow-sm">Create New Project</h1>
            </div>
          </div>

          {/* Form */}
          <Card className="bg-[#111A22]/80 backdrop-blur-xl border border-white/10 shadow-2xl relative overflow-hidden">
            {/* Glowing borders top edge */}
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>

            <CardHeader className="border-b border-white/10 bg-white/[0.02] relative z-10">
              <CardTitle className="text-white flex items-center gap-2">Project Details</CardTitle>
              <CardDescription className="text-white/60">
                Fill in the basic information for your project
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 relative z-10">
              <form onSubmit={submit} className="space-y-8">
                {/* Essential Information */}
                <div className="relative border-l-[3px] border-indigo-500 pl-5 ml-2">
                  {/* Small circle indicator */}
                  <div className="absolute top-1 -left-[9px] w-4 h-4 rounded-full bg-indigo-500 border-[3px] border-[#111A22] shadow-[0_0_8px_rgba(99,102,241,0.6)]" />

                  <h3 className="text-lg font-semibold text-white mb-5 flex items-center">
                    Essential Information
                  </h3>
                  <div className="space-y-6">
                    <div className="space-y-2.5">
                      <Label htmlFor="name" className="text-sm font-medium text-white/90">
                        Project Name <span className="text-red-400">*</span>
                      </Label>
                      <Input
                        id="name"
                        type="text"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        placeholder="Enter project name"
                        className={`h-12 bg-black/40 border-white/10 rounded-xl text-white placeholder-white/40 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner ${errors.name ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500' : ''}`}
                        required
                      />
                      {errors.name && <p className="text-sm text-red-400 font-medium mt-1">{errors.name}</p>}
                      <p className="text-xs text-white/40">Give your project a clear, descriptive name</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-2.5">
                        <Label htmlFor="start_date" className="text-sm font-medium text-white/90">
                          Start Date <span className="text-red-400">*</span>
                        </Label>
                        <Input
                          id="start_date"
                          type="date"
                          value={data.start_date}
                          onChange={(e) => {
                            setData('start_date', e.target.value);
                            if (data.due_date && new Date(e.target.value) > new Date(data.due_date)) {
                              setData('due_date', '');
                            }
                          }}
                          min={new Date().toISOString().split('T')[0]}
                          className={`h-12 bg-black/40 border-white/10 rounded-xl text-white/90 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 shadow-inner dark-date-input ${errors.start_date ? 'border-red-500/50' : ''}`}
                          style={{ colorScheme: 'dark' }}
                          required
                        />
                        {errors.start_date && <p className="text-sm text-red-400 font-medium mt-1">{errors.start_date}</p>}
                        <p className="text-xs text-white/40">When the project begins</p>
                      </div>

                      <div className="space-y-2.5">
                        <Label htmlFor="due_date" className="text-sm font-medium text-white/90">
                          Due Date <span className="text-red-400">*</span>
                        </Label>
                        <Input
                          id="due_date"
                          type="date"
                          value={data.due_date}
                          onChange={(e) => setData('due_date', e.target.value)}
                          min={data.start_date || new Date().toISOString().split('T')[0]}
                          className={`h-12 bg-black/40 border-white/10 rounded-xl text-white/90 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 shadow-inner dark-date-input ${errors.due_date ? 'border-red-500/50' : ''}`}
                          style={{ colorScheme: 'dark' }}
                          required
                        />
                        {errors.due_date && <p className="text-sm text-red-400 font-medium mt-1">{errors.due_date}</p>}
                        <p className="text-xs text-white/40">Project completion target</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Optional Information */}
                <div className="relative border-l-[3px] border-white/20 pl-5 ml-2">
                  <div className="absolute top-1 -left-[9px] w-4 h-4 rounded-full bg-[#111A22] border-[3px] border-white/20" />

                  <h3 className="text-lg font-semibold text-white mb-5 flex items-center">
                    Optional Information
                    <Badge variant="outline" className="ml-3 text-[10px] uppercase font-bold tracking-wider border-white/10 bg-white/5 text-white/50">Can be added later</Badge>
                  </h3>
                  <div className="space-y-6">
                    <div className="space-y-2.5">
                      <Label htmlFor="description" className="text-sm font-medium text-white/90">
                        Description
                      </Label>
                      <Textarea
                        id="description"
                        value={data.description}
                        onChange={(e) => setData('description', e.target.value)}
                        placeholder="Describe the project goals, objectives, and scope"
                        rows={4}
                        className={`bg-black/40 border-white/10 rounded-xl text-white placeholder-white/40 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner resize-none ${errors.description ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500' : ''}`}
                      />
                      {errors.description && <p className="text-sm text-red-400 mt-1">{errors.description}</p>}
                      <p className="text-xs text-white/40">Help team members understand the project purpose</p>
                    </div>

                    <div className="space-y-2.5">
                      <Label htmlFor="status" className="text-sm font-medium text-white/90">
                        Status
                      </Label>
                      <Select value={data.status} onValueChange={(value) => setData('status', value)}>
                        <SelectTrigger className="h-12 bg-black/40 border-white/10 rounded-xl text-white focus:ring-indigo-500">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#1e293b] border-white/10 text-white shadow-xl backdrop-blur-xl">
                          <SelectItem value="active" className="text-white hover:bg-white/10 cursor-pointer focus:bg-white/10">
                            <span className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                              Active
                            </span>
                          </SelectItem>
                          <SelectItem value="on_hold" className="text-white hover:bg-white/10 cursor-pointer focus:bg-white/10">
                            <span className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
                              On Hold
                            </span>
                          </SelectItem>
                          <SelectItem value="planning" className="text-white hover:bg-white/10 cursor-pointer focus:bg-white/10">
                            <span className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                              Planning
                            </span>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      {errors.status && <p className="text-sm text-red-400 mt-1">{errors.status}</p>}
                      <p className="text-xs text-white/40">Current project status</p>
                    </div>
                  </div>
                </div>

                {/* Team Setup */}
                <div className="space-y-3 pt-4 border-t border-white/10">
                  <Label className="flex items-center gap-2 text-sm font-medium text-white/90">
                    <Users className="h-4 w-4 text-indigo-400" />
                    Team Setup
                    <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-wider border-white/10 bg-white/5 text-white/50">Optional</Badge>
                  </Label>
                  <div className="border border-white/10 rounded-xl p-5 space-y-4 bg-black/20 shadow-inner">
                    <div className="flex flex-wrap gap-2.5">
                      {selectedMembers.map((member) => (
                        <Badge key={member.id} variant="secondary" className="flex items-center gap-2 bg-indigo-500/10 hover:bg-indigo-500/20 py-1.5 pl-1.5 pr-2.5 border border-indigo-500/20 text-indigo-300 transition-colors">
                          <Avatar className="h-5 w-5 border border-white/10">
                            <AvatarImage src={member.avatar} />
                            <AvatarFallback className="text-[10px] bg-indigo-600 text-white font-semibold">
                              {member.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm font-medium">{member.name}</span>
                          <button
                            type="button"
                            onClick={() => removeMember(member.id)}
                            className="ml-1 h-4 w-4 rounded-full flex items-center justify-center hover:bg-white/20 text-indigo-300 hover:text-white transition-all ml-1"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                    <Select onValueChange={(value) => {
                      const user = members.find(u => u.id === parseInt(value));
                      if (user) addMember(user);
                    }}>
                      <SelectTrigger className="h-12 bg-white/5 border-white/10 rounded-xl text-white hover:bg-white/10 transition-colors focus:ring-indigo-500">
                        <SelectValue placeholder="Add team member..." />
                      </SelectTrigger>
                      <SelectContent className="bg-[#1e293b] border-white/10 text-white shadow-xl backdrop-blur-xl">
                        {members
                          .filter(m => !selectedMembers.find(sm => sm.id === m.id))
                          .filter(m => m.id !== auth?.user?.id)
                          .map((member) => (
                            <SelectItem key={member.id} value={member.id.toString()} className="text-white hover:bg-white/10 cursor-pointer focus:bg-white/10">
                              <div className="flex items-center gap-3 py-1">
                                <Avatar className="h-6 w-6 border border-white/10">
                                  <AvatarImage src={member.avatar} />
                                  <AvatarFallback className="text-[10px] bg-indigo-600 text-white">
                                    {member.name.split(' ').map(n => n[0]).join('')}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="font-medium">{member.name}</span>
                              </div>
                            </SelectItem>
                          ))}
                        {members.filter(m => !selectedMembers.find(sm => sm.id === m.id)).length === 0 && (
                          <div className="py-3 px-2 text-center text-sm text-white/50">All members added</div>
                        )}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-white/40">Add team members who will work on this project</p>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end gap-3 pt-6 border-t border-white/10">
                  <Link href="/projects">
                    <Button type="button" variant="outline" className="border-white/10 text-white hover:bg-white/5">
                      Cancel
                    </Button>
                  </Link>
                  <Button type="submit" disabled={processing} className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 font-semibold shadow-[0_0_15px_rgba(99,102,241,0.4)] hover:shadow-[0_0_20px_rgba(99,102,241,0.6)] hover:scale-[1.02] transition-all relative overflow-hidden group">
                    <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:animate-shimmer" />
                    {processing ? (
                      <span className="flex items-center">
                        <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                        Creating...
                      </span>
                    ) : 'Create Project'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}
