import React, { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import MainLayout from '@/layouts/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Building2,
  Users,
  Mail,
  Settings,
  Save,
  UserPlus,
  Trash2,
  Crown,
  Shield,
  Eye
} from 'lucide-react';
import { useWorkspace } from '@/context/WorkspaceContext';

export default function WorkspaceSettings() {
  const { props } = usePage();
  const { workspace, members, pendingInvitations } = props;
  const { currentWorkspace, hasPermission } = useWorkspace();
  const canManageSettings = hasPermission('manage_settings');

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: workspace.name,
    description: workspace.description || '',
  });

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canManageSettings) return;
    setLoading(true);
    setMessage('');

    router.patch(
      route('workspaces.settings.update', workspace.id),
      formData,
      {
        onSuccess: () => { setMessage('Workspace settings updated successfully!'); setMessageType('success'); },
        onError: () => { setMessage('Failed to update workspace settings.'); setMessageType('error'); },
        onFinish: () => setLoading(false),
      }
    );
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin': return <Crown className="h-4 w-4 text-amber-500" />;
      case 'member': return <Shield className="h-4 w-4 text-indigo-400" />;
      case 'client': return <Eye className="h-4 w-4 text-white/50" />;
      default: return <Users className="h-4 w-4 text-white/50" />;
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin': return 'bg-amber-500/15 text-amber-400 border border-amber-500/20';
      case 'member': return 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/20';
      case 'client': return 'bg-white/[0.06] text-white/50 border border-white/10';
      default: return 'bg-white/[0.06] text-white/50 border border-white/10';
    }
  };

  return (
    <>
      <Head title="Workspace Settings - CollabTool" />

      <MainLayout title="Workspace Settings">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center gap-3">
            <Building2 className="h-8 w-8 text-indigo-400" />
            <div>
              <h1 className="text-2xl font-bold text-white">Workspace Settings</h1>
              <p className="text-white/40">Manage your workspace configuration</p>
            </div>
          </div>

          {message && (
            <Alert className={messageType === 'success' ? 'border-emerald-500/20 bg-emerald-500/10' : 'border-red-500/20 bg-red-500/10'}>
              <AlertDescription className={messageType === 'success' ? 'text-emerald-400 font-medium' : 'text-red-400 font-medium'}>
                {message}
              </AlertDescription>
            </Alert>
          )}

          {/* Workspace Details */}
          <Card className="bg-white/[0.03] backdrop-blur-xl border-white/[0.06] rounded-2xl">
            <CardHeader className="border-b border-white/[0.06]">
              <CardTitle className="flex items-center gap-2 text-white">
                <Settings className="h-5 w-5 text-indigo-400" />
                Workspace Details
              </CardTitle>
              <CardDescription className="text-white/40">
                Update your workspace information
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {!canManageSettings && (
                <Alert className="mb-4 border-amber-500/20 bg-amber-500/10">
                  <AlertDescription className="text-amber-400 font-medium">
                    You don't have permission to update workspace settings.
                  </AlertDescription>
                </Alert>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-bold text-white/70 mb-1">
                    Workspace Name
                  </label>
                  <Input
                    id="name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    disabled={!canManageSettings}
                    required
                    className="h-11 bg-white/5 border-white/10 text-white rounded-xl focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="description" className="block text-sm font-bold text-white/70 mb-1">
                    Description
                  </label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    placeholder="Describe your workspace..."
                    disabled={!canManageSettings}
                    className="bg-white/5 border-white/10 text-white placeholder-white/30 rounded-xl resize-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all font-medium"
                  />
                </div>

                <Button type="submit" disabled={loading || !canManageSettings} className="mt-4 h-11 px-6 rounded-xl bg-indigo-600/80 hover:bg-indigo-500/80 text-white border border-indigo-500/30 font-bold shadow-[0_0_15px_rgba(99,102,241,0.2)] hover:shadow-[0_0_20px_rgba(99,102,241,0.3)] transition-all">
                  {loading ? 'Saving...' : (
                    <><Save className="h-4 w-4 mr-2" />Save Changes</>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>


          {/* Members */}
          <Card className="bg-white/[0.03] backdrop-blur-xl border-white/[0.06] rounded-2xl">
            <CardHeader className="border-b border-white/[0.06]">
              <CardTitle className="flex items-center gap-2 text-white">
                <Users className="h-5 w-5 text-indigo-400" />
                Team Members
              </CardTitle>
              <CardDescription className="text-white/40">
                Manage workspace members and their roles
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-3">
                {members.map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-3 bg-white/[0.02] rounded-xl border border-white/[0.04] hover:bg-white/[0.04] transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-indigo-500/15 border border-indigo-500/20 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold text-indigo-400">
                          {member.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-bold text-white text-sm">{member.name}</p>
                        <p className="text-xs text-white/40">{member.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getRoleIcon(member.pivot?.role)}
                      <Badge className={getRoleBadgeColor(member.pivot?.role)}>
                        {member.pivot?.role || 'member'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Pending Invitations */}
          {pendingInvitations && pendingInvitations.length > 0 && (
            <Card className="bg-white/[0.03] backdrop-blur-xl border-white/[0.06] rounded-2xl">
              <CardHeader className="border-b border-white/[0.06]">
                <CardTitle className="flex items-center gap-2 text-white">
                  <Mail className="h-5 w-5 text-amber-500" />
                  Pending Invitations
                </CardTitle>
                <CardDescription className="text-white/40">
                  Users who have been invited but haven't accepted yet
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  {pendingInvitations.map((invitation) => (
                    <div key={invitation.id} className="flex items-center justify-between p-3 bg-amber-500/10 rounded-xl border border-amber-500/20">
                      <div className="flex items-center gap-3">
                        <Mail className="h-5 w-5 text-amber-500" />
                        <div>
                          <p className="font-bold text-white text-sm">{invitation.email}</p>
                          <p className="text-xs text-white/40">
                            Invited {new Date(invitation.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getRoleIcon(invitation.role)}
                        <Badge className={getRoleBadgeColor(invitation.role)}>
                          {invitation.role}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </MainLayout>
    </>
  );
}
