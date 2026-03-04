import { Head, usePage, router } from '@inertiajs/react';
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  Users,
  Mail,
  UserPlus,
  Plus,
  X,
  Crown,
  Shield,
  Eye,
  ArrowLeft,
  ArrowRight
} from 'lucide-react';
import { useWorkspace } from '@/context/WorkspaceContext';
import MainLayout from '@/layouts/MainLayout';

export default function InviteMembers() {
  const { props } = usePage();
  const { currentWorkspace } = useWorkspace();
  const { workspaceUsers } = props;

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const [invitations, setInvitations] = useState([
    { email: '', role: 'member' }
  ]);

  useEffect(() => {
    const refreshCSRF = async () => {
      try { await window.axios.get('/sanctum/csrf-cookie'); } catch (error) { console.warn('CSRF refresh failed:', error); }
    };
    refreshCSRF();
    const interval = setInterval(refreshCSRF, 90 * 1000);
    return () => clearInterval(interval);
  }, []);

  const validateInvitations = () => {
    const newErrors = {};
    invitations.forEach((inv, index) => {
      if (inv.email.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(inv.email)) {
          newErrors[`invitations.${index}.email`] = 'Please enter a valid email address';
        }
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const addInvitation = () => setInvitations([...invitations, { email: '', role: 'member' }]);
  const removeInvitation = (index) => setInvitations(invitations.filter((_, i) => i !== index));
  const updateInvitation = (index, field, value) => {
    const newInvitations = [...invitations];
    newInvitations[index][field] = value;
    setInvitations(newInvitations);
  };

  const removeWorkspaceMember = async (userId) => {
    if (!confirm('Are you sure you want to remove this team member from the workspace?')) return;
    try {
      await router.delete(route('workspaces.users.remove', [currentWorkspace.id, userId]), {
        onSuccess: () => {
          setErrors({ general: 'Team member removed successfully.' });
          setTimeout(() => { setErrors({}); router.reload(); }, 2000);
        },
        onError: (errors) => { setErrors({ general: 'Failed to remove team member. Please try again.' }); }
      });
    } catch (error) { setErrors({ general: 'Failed to remove team member. Please try again.' }); }
  };

  const sendInvitations = async () => {
    if (!validateInvitations()) return;
    setLoading(true);
    try {
      const validInvitations = invitations.filter(inv => inv.email.trim());
      if (validInvitations.length === 0) { setErrors({ general: 'Please add at least one email address' }); return; }

      await router.post(`/workspaces/${currentWorkspace.id}/invite`, {
        invitations: validInvitations
      }, {
        onSuccess: () => {
          router.visit(route('workspaces.settings', currentWorkspace.id), {
            method: 'get', data: { success: 'Invitations sent successfully!' }
          });
        },
        onError: (errors) => { setErrors(errors); }
      });
    } catch (error) { setErrors({ general: 'Failed to send invitations. Please try again.' }); }
    finally { setLoading(false); }
  };

  return (
    <MainLayout>
      <Head title="Invite Team Members" />

      <div className="py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 mb-4">
              <div className="h-12 w-12 bg-indigo-600/80 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.2)] border border-indigo-500/30">
                <UserPlus className="h-6 w-6 text-white" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Invite Team Members</h1>
            <p className="text-white/50">Add team members to help you complete projects. Clients are automatically included when you create workspaces in the marketplace, so no need to invite them here.</p>
          </div>

          {/* Main Content */}
          <Card className="bg-white/[0.03] backdrop-blur-xl border-white/[0.06] rounded-2xl">
            <CardContent className="p-8">
              <div className="space-y-6">
                {/* Error/Success Display */}
                {errors.general && (
                  <div className={`p-4 rounded-xl border ${errors.general.includes('successfully')
                    ? 'bg-emerald-500/10 border-emerald-500/20'
                    : 'bg-red-500/10 border-red-500/20'
                    }`}>
                    <p className={`font-bold text-sm ${errors.general.includes('successfully') ? 'text-emerald-400' : 'text-red-400'}`}>
                      {errors.general}
                    </p>
                  </div>
                )}

                {/* Current Workspace Members */}
                {workspaceUsers && workspaceUsers.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-md font-bold text-white mb-3">Current Team Members (Admins & Members)</h4>
                    <div className="bg-white/[0.02] rounded-xl p-4 border border-white/[0.04]">
                      <div className="space-y-2">
                        {workspaceUsers.map((member) => (
                          <div key={member.id} className="flex items-center justify-between p-3 bg-white/[0.02] rounded-xl border border-white/[0.04] hover:bg-white/[0.04] transition-colors">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-indigo-500/15 border border-indigo-500/20 rounded-full flex items-center justify-center">
                                <span className="text-indigo-400 font-bold text-sm">
                                  {member.name.charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <div>
                                <div className="font-bold text-white text-sm">{member.name}</div>
                                <div className="text-xs text-white/40">{member.email}</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-[10px] uppercase tracking-wider bg-transparent border-white/10 text-white/50">
                                {member.workspace_role}
                              </Badge>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => removeWorkspaceMember(member.id)}
                                className="text-red-400 hover:text-red-300 hover:bg-red-500/20 border-red-500/20 bg-transparent h-7 px-2"
                              >
                                <X className="h-3 w-3 mr-1" />
                                Remove
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Invitations Section */}
                <div className="pt-2">
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <Users className="h-5 w-5 text-indigo-400" />
                    Invite Team Members
                  </h3>

                  <div className="space-y-4">
                    {invitations.map((invitation, index) => (
                      <div key={index} className="bg-white/[0.02] rounded-xl p-4 border border-white/[0.04]">
                        <div className="flex gap-4">
                          <div className="flex-1">
                            <Input
                              type="email"
                              value={invitation.email}
                              onChange={(e) => updateInvitation(index, 'email', e.target.value)}
                              placeholder="colleague@example.com"
                              className="h-11 bg-white/5 border-white/10 text-white placeholder-white/30 rounded-xl focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all font-medium"
                            />
                            {errors[`invitations.${index}.email`] && (
                              <p className="text-red-400 text-xs mt-1.5 font-medium">{errors[`invitations.${index}.email`]}</p>
                            )}
                          </div>
                          {invitations.length > 1 && (
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => removeInvitation(index)}
                              className="h-11 w-11 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-500/20 border-red-500/20 bg-transparent flex-shrink-0"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}

                    <Button
                      type="button"
                      variant="outline"
                      onClick={addInvitation}
                      className="w-full h-11 border-dashed border-white/20 text-white/50 hover:text-white hover:bg-white/5 hover:border-white/30 rounded-xl transition-all font-bold"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Another Invitation
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>

            {/* Footer */}
            <div className="px-8 py-6 border-t border-white/[0.06] bg-white/[0.02] rounded-b-2xl flex-shrink-0">
              <div className="flex justify-between items-center">
                <div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => window.history.back()}
                    disabled={loading}
                    className="h-11 border-white/10 bg-transparent text-white/70 hover:text-white hover:bg-white/10 rounded-xl px-6 transition-all font-bold"
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                  </Button>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={sendInvitations}
                    disabled={loading}
                    className="h-11 px-8 rounded-xl bg-indigo-600/80 hover:bg-indigo-500/80 text-white border border-indigo-500/30 font-bold shadow-[0_0_15px_rgba(99,102,241,0.2)] hover:shadow-[0_0_20px_rgba(99,102,241,0.3)] transition-all"
                  >
                    {loading ? 'Sending...' : (
                      <>Send Invitations<ArrowRight className="h-4 w-4 ml-2" /></>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}
