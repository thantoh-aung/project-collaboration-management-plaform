import { Head, Link, useForm, usePage } from '@inertiajs/react';
import MainLayout from '@/layouts/MainLayout';
import { useWorkspace } from '@/context/WorkspaceContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  ArrowLeft,
  Save,
  Users,
  Eye,
  X
} from 'lucide-react';
import { useState } from 'react';
import { router } from '@inertiajs/react';

export default function ProjectEdit({ project, workspaceUsers, teamMembers }) {
  const { props } = usePage();
  const { auth } = props;
  const { currentWorkspace, userRole, loading, error, hasPermission } = useWorkspace();

  const [selectedMembers, setSelectedMembers] = useState(teamMembers || []);

  const { data, setData, patch, processing, errors, reset } = useForm({
    name: project.name || '',
    description: project.description || '',
    status: project.status || 'active',
    start_date: project.start_date ? new Date(project.start_date).toISOString().split('T')[0] : '',
    due_date: project.due_date ? new Date(project.due_date).toISOString().split('T')[0] : '',
    members: teamMembers?.map(m => m.id) || [],
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const memberIds = selectedMembers.map(m => m.id || m);
    const submitData = { ...data, members: memberIds };

    const currentUserId = props.auth?.user?.id;
    const finalSubmitData = (memberIds.length === 1 && memberIds[0] === currentUserId)
      ? { ...submitData, members: [] }
      : submitData;

    router.patch(`/projects/${project.id}`, finalSubmitData, {
      onSuccess: () => { router.visit('/projects'); },
      onError: (errors) => { console.error('Update failed:', errors); },
    });
  };

  const addMember = (user) => {
    if (!selectedMembers.find(m => (m.id || m) === (user.id || user))) {
      setSelectedMembers([...selectedMembers, user]);
    }
  };

  const removeMember = (memberId) => {
    setSelectedMembers(selectedMembers.filter(m => (m.id || m) !== memberId));
  };

  const members = workspaceUsers?.filter(u => u.id !== auth?.user?.id && (u.workspace_role === 'member' || u.workspace_role === 'admin')) || [];

  return (
    <>
      <Head title={`Edit Project - ${project.name}`} />

      <MainLayout title="Edit Project">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-4">
              <Link href="/projects">
                <Button variant="outline" size="sm" className="border-white/[0.06] text-white/60 hover:text-white hover:bg-white/[0.06]">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Projects
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-white">Edit Project</h1>
                <p className="text-sm text-white/40">Update project information and settings</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <Card className="bg-white/[0.03] backdrop-blur-xl border-white/[0.06] rounded-2xl">
            <CardHeader className="border-b border-white/[0.06] p-6">
              <CardTitle className="text-xl font-bold text-white">Project Details</CardTitle>
              <CardDescription className="text-sm text-white/40">
                Update the information for your project
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Essential Information */}
                <div>
                  <h3 className="text-lg font-bold text-white mb-4">Essential Information</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-sm font-bold text-white/70">
                        Project Name <span className="text-red-400">*</span>
                      </Label>
                      <Input
                        id="name"
                        type="text"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        placeholder="Enter project name"
                        className={`h-11 bg-white/5 border-white/10 text-white rounded-xl placeholder-white/30 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all ${errors.name ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : ''}`}
                        required
                      />
                      {errors.name && <p className="text-sm text-red-400 mt-1">{errors.name}</p>}
                      <p className="text-xs text-white/30">Give your project a clear, descriptive name</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="start_date" className="text-sm font-bold text-white/70">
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
                          className={`h-11 bg-white/5 border-white/10 text-white rounded-xl focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all [color-scheme:dark] ${errors.start_date ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : ''}`}
                          required
                        />
                        {errors.start_date && <p className="text-sm text-red-400 mt-1">{errors.start_date}</p>}
                        <p className="text-xs text-white/30">When the project begins</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="due_date" className="text-sm font-bold text-white/70">
                          Due Date <span className="text-red-400">*</span>
                        </Label>
                        <Input
                          id="due_date"
                          type="date"
                          value={data.due_date}
                          onChange={(e) => setData('due_date', e.target.value)}
                          min={data.start_date}
                          className={`h-11 bg-white/5 border-white/10 text-white rounded-xl focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all [color-scheme:dark] ${errors.due_date ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : ''}`}
                          required
                        />
                        {errors.due_date && <p className="text-sm text-red-400 mt-1">{errors.due_date}</p>}
                        <p className="text-xs text-white/30">Project completion target</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Optional Information */}
                <div className="pt-6 border-t border-white/10">
                  <h3 className="text-lg font-bold text-white mb-4">
                    Optional Information
                    <Badge variant="outline" className="ml-2 text-[10px] border-white/10 text-white/40 uppercase tracking-wider bg-transparent">Can be added later</Badge>
                  </h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="description" className="text-sm font-bold text-white/70">
                        Description
                      </Label>
                      <Textarea
                        id="description"
                        value={data.description}
                        onChange={(e) => setData('description', e.target.value)}
                        placeholder="Describe the project goals, objectives, and scope"
                        rows={4}
                        className={`bg-white/5 border-white/10 text-white placeholder-white/30 rounded-xl resize-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all ${errors.description ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : ''}`}
                      />
                      {errors.description && <p className="text-sm text-red-400 mt-1">{errors.description}</p>}
                      <p className="text-xs text-white/30">Help team members understand the project purpose</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="status" className="text-sm font-bold text-white/70">
                        Status
                      </Label>
                      <Select
                        value={data.status}
                        onValueChange={(value) => setData('status', value)}
                      >
                        <SelectTrigger className="h-11 bg-white/5 border-white/10 text-white rounded-xl focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500/50 transition-all">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#1e293b] border-white/10 text-white">
                          <SelectItem value="planning" className="hover:bg-white/5 focus:bg-white/5 focus:text-white cursor-pointer">📋 Planning</SelectItem>
                          <SelectItem value="active" className="hover:bg-white/5 focus:bg-white/5 focus:text-white cursor-pointer">🟢 Active</SelectItem>
                          <SelectItem value="on_hold" className="hover:bg-white/5 focus:bg-white/5 focus:text-white cursor-pointer">⏸️ On Hold</SelectItem>
                          <SelectItem value="completed" className="hover:bg-white/5 focus:bg-white/5 focus:text-white cursor-pointer">✅ Completed</SelectItem>
                        </SelectContent>
                      </Select>
                      {errors.status && <p className="text-sm text-red-400 mt-1">{errors.status}</p>}
                      <p className="text-xs text-white/30">Current project status</p>
                    </div>
                  </div>
                </div>

                {/* Team Setup */}
                <div className="pt-6 border-t border-white/10 space-y-4">
                  <Label className="flex items-center gap-2 text-sm font-bold text-white">
                    <Users className="h-4 w-4 text-indigo-400" />
                    Team Setup
                    <Badge variant="outline" className="text-[10px] border-white/10 text-white/40 uppercase tracking-wider bg-transparent">Optional</Badge>
                  </Label>
                  <div className="bg-white/5 border border-white/10 rounded-xl p-5 space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {selectedMembers.map((member) => {
                        const memberData = typeof member === 'object' ? member : workspaceUsers?.find(u => u.id === member);
                        return memberData ? (
                          <Badge key={memberData.id} variant="secondary" className="flex items-center gap-1.5 bg-white/10 border border-white/10 text-white/90 py-1 pl-1 pr-2">
                            <Avatar className="h-5 w-5">
                              <AvatarImage src={memberData.avatar_url || memberData.avatar} />
                              <AvatarFallback className="text-[10px] bg-indigo-600 text-white">
                                {memberData.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-xs font-medium">{memberData.name}</span>
                            <button
                              type="button"
                              onClick={() => removeMember(memberData.id)}
                              className="ml-0.5 text-white/50 hover:text-red-400 hover:bg-white/10 rounded-full p-0.5 transition-colors focus:outline-none"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </Badge>
                        ) : null;
                      })}
                    </div>
                    <Select onValueChange={(value) => {
                      const user = members.find(u => u.id === parseInt(value));
                      if (user) addMember(user);
                    }}>
                      <SelectTrigger className="h-11 bg-white/5 border-white/10 text-white rounded-xl focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500/50 transition-all">
                        <SelectValue placeholder="Add team member..." />
                      </SelectTrigger>
                      <SelectContent className="bg-[#1e293b] border-white/10 text-white">
                        {members
                          .filter(m => !selectedMembers.find(sm => (sm.id || sm) === m.id))
                          .map((member) => (
                            <SelectItem key={member.id} value={member.id.toString()} className="hover:bg-white/5 focus:bg-white/5 focus:text-white cursor-pointer">
                              <div className="flex items-center gap-2">
                                <Avatar className="h-5 w-5">
                                  <AvatarImage src={member.avatar_url || member.avatar} />
                                  <AvatarFallback className="text-[10px] bg-indigo-600 text-white">
                                    {member.name.split(' ').map(n => n[0]).join('')}
                                  </AvatarFallback>
                                </Avatar>
                                {member.name}
                              </div>
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-white/30">Add team members who will work on this project</p>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end gap-3 pt-6 border-t border-white/10">
                  <Link href="/projects">
                    <Button type="button" variant="outline" className="h-11 border-white/10 bg-transparent text-white/70 hover:text-white hover:bg-white/10 rounded-xl px-6 transition-all font-bold">
                      Cancel
                    </Button>
                  </Link>
                  <Button type="submit" disabled={processing} className="h-11 bg-indigo-600/80 hover:bg-indigo-500/80 text-white border border-indigo-500/30 backdrop-blur-xl shadow-[0_0_20px_rgba(99,102,241,0.2)] hover:shadow-[0_0_25px_rgba(99,102,241,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all rounded-xl px-8 font-bold">
                    <Save className="h-4 w-4 mr-2" />
                    {processing ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    </>
  );
}
