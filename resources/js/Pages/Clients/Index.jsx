import { Head } from '@inertiajs/react';
import MainLayout from '@/layouts/MainLayout';
import UserProfileLink from '@/components/UserProfileLink';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Users, Mail, Shield, Calendar } from 'lucide-react';

export default function ClientsIndex({ clients, auth, message }) {
  const getRoleBadgeColor = (role) => {
    const colors = {
      admin: 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/20',
      member: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
      client: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
    };
    return colors[role] || 'bg-white/[0.06] text-white/50 border border-white/10';
  };

  return (
    <>
      <Head title="Clients" />

      <MainLayout title="Clients">
        <div className="max-w-7xl mx-auto">
          {message ? (
            <div className="text-center py-12">
              <Users className="mx-auto h-12 w-12 text-white/20" />
              <h3 className="mt-2 text-sm font-bold text-white">{message}</h3>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-white">Clients</h1>
                <p className="mt-1 text-sm text-white/40">
                  Client users in {auth?.current_workspace?.name}
                </p>
              </div>

              {clients.length > 0 ? (
                <div className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] rounded-2xl overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-white/[0.02] border-b border-white/[0.06] hover:bg-transparent">
                        <TableHead className="font-bold text-white/60">Client</TableHead>
                        <TableHead className="font-bold text-white/60">Role</TableHead>
                        <TableHead className="font-bold text-white/60">Permissions</TableHead>
                        <TableHead className="font-bold text-white/60">Joined</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {clients.map((client) => (
                        <TableRow key={client.id} className="hover:bg-white/[0.04] border-b border-white/[0.06] transition-colors">
                          <TableCell>
                            <UserProfileLink userId={client.id}>
                              <div className="flex items-center gap-3">
                                <Avatar className="h-10 w-10">
                                  <AvatarImage src={client.avatar_url} alt={client.name} />
                                  <AvatarFallback className="bg-indigo-500/15 border border-indigo-500/20 text-indigo-400 font-bold text-sm">
                                    {client.name?.charAt(0)?.toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="text-sm font-bold text-white hover:text-indigo-400 transition-colors">
                                    {client.name}
                                  </p>
                                  <p className="text-xs text-white/40">
                                    {client.email}
                                  </p>
                                </div>
                              </div>
                            </UserProfileLink>
                          </TableCell>
                          <TableCell>
                            <Badge className={getRoleBadgeColor(client.workspace_role)}>
                              {client.workspace_role}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {client.global_roles && client.global_roles.length > 0 ? (
                                client.global_roles.map((role) => (
                                  <Badge key={role} variant="outline" className="text-[10px] uppercase tracking-wider text-white/40 border-white/10 bg-transparent">
                                    {role}
                                  </Badge>
                                ))
                              ) : (
                                <span className="text-xs font-bold text-white/30">Read Only</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center text-xs font-medium text-white/40">
                              <Calendar className="w-4 h-4 mr-1.5" />
                              {new Date(client.created_at).toLocaleDateString()}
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
                  <h3 className="mt-2 text-sm font-bold text-white">No clients</h3>
                  <p className="mt-1 text-sm text-white/40 font-medium">
                    No client accounts have been added to this workspace yet.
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
