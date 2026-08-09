import { Head } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import UserProfileLink from '@/components/UserProfileLink';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Users, Shield, Calendar, Mail } from 'lucide-react';

export default function TeamIndex({ team, auth, message }) {
  const getRoleBadgeColor = (role) => {
    const colors = {
      admin: 'bg-indigo-500/15 text-indigo-400',
      member: 'bg-blue-500/15 text-blue-400',
      client: 'bg-emerald-500/15 text-emerald-400',
    };
    return colors[role] || 'bg-white/10 text-white/60';
  };

  return (
    <>
      <Head title="Team" />

      <MainLayout title="Team">
        <div className="max-w-7xl mx-auto">
          {message ? (
            <div className="text-center py-12">
              <Users className="mx-auto h-12 w-12 text-white/20" />
              <h3 className="mt-2 text-sm font-medium text-white">{message}</h3>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-white">Team Members</h1>
                <p className="mt-1 text-sm text-white/50">
                  Manage and view team members in {auth?.current_workspace?.name}
                </p>
              </div>

              {team.length > 0 ? (
                <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-white/5 border-b border-white/10">
                        <TableHead className="font-semibold text-white/60">Member</TableHead>
                        <TableHead className="font-semibold text-white/60">Role</TableHead>
                        <TableHead className="font-semibold text-white/60">Permissions</TableHead>
                        <TableHead className="font-semibold text-white/60">Joined</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {team.map((member) => (
                        <TableRow key={member.id} className="hover:bg-white/5 border-b border-white/10">
                          <TableCell>
                            <UserProfileLink userId={member.id}>
                              <div className="flex items-center gap-3">
                                <Avatar className="h-10 w-10 border border-white/10">
                                  <AvatarImage src={member.avatar_url} alt={member.name} />
                                  <AvatarFallback className="bg-indigo-600 text-white text-xs">
                                    {member.name?.charAt(0)?.toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="text-sm font-medium text-white hover:text-indigo-400 transition-colors">
                                    {member.name}
                                  </p>
                                  <p className="text-sm text-white/50">
                                    {member.email}
                                  </p>
                                </div>
                              </div>
                            </UserProfileLink>
                          </TableCell>
                          <TableCell>
                            <Badge className={getRoleBadgeColor(member.workspace_role)}>
                              {member.workspace_role}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {member.global_roles && member.global_roles.length > 0 ? (
                                member.global_roles.map((role) => (
                                  <Badge key={role} variant="outline" className="text-xs text-white/60 border-white/10">
                                    {role}
                                  </Badge>
                                ))
                              ) : (
                                <span className="text-sm text-white/40">
                                  {member.workspace_role === 'admin' ? 'All Access' :
                                    member.workspace_role === 'member' ? 'Read, Write' :
                                      'None'}
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center text-sm text-white/50">
                              <Calendar className="w-4 h-4 mr-1.5" />
                              {new Date(member.created_at).toLocaleDateString()}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Users className="mx-auto h-12 w-12 text-white/20" />
                  <h3 className="mt-2 text-sm font-medium text-white">No team members</h3>
                  <p className="mt-1 text-sm text-white/50">
                    Get started by inviting team members to your workspace.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </MainLayout>
    </>
  );
}
