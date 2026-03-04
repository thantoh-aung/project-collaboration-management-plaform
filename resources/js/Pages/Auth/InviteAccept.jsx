import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Users, Mail, CheckCircle, AlertCircle, ArrowLeft, Building, Calendar, User } from 'lucide-react';

export default function InviteAccept({ auth, invitation, error }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(error || '');
  const [messageType, setMessageType] = useState(error ? 'error' : '');

  const handleAccept = async () => {
    if (!auth?.user) {
      try {
        await axios.post('/store-invite-token', { token: invitation.token });
        await new Promise(resolve => setTimeout(resolve, 100));
        router.visit(route('login'), { method: 'get', data: { invite: invitation.token } });
      } catch {
        setMessage('Failed to process invitation. Please try again.');
        setMessageType('error');
      }
      return;
    }
    setLoading(true); setMessage('');
    router.post(route('invites.accept', invitation.token), {}, {
      onSuccess: () => { },
      onError: (errors) => { setMessage(errors.error || 'Failed to accept invitation.'); setMessageType('error'); setLoading(false); },
    });
  };

  if (error || !invitation) {
    return (
      <>
        <Head title="Invalid Invitation" />
        <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-[#0B0F19]">
          <div className="sm:mx-auto sm:w-full sm:max-w-md">
            <div className="text-center mb-8">
              <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
              <h2 className="mt-6 text-3xl font-extrabold text-white">Invalid Invitation</h2>
              <p className="mt-2 text-sm text-white/50">{error}</p>
            </div>
            <Card className="shadow-sm border-white/[0.06] bg-white/[0.03] backdrop-blur-xl rounded-2xl">
              <CardContent className="pt-6">
                <Button variant="secondary" className="w-full bg-white/5 hover:bg-white/10 text-white border border-white/10 h-11 rounded-xl" asChild>
                  <Link href={route('login')}><ArrowLeft className="h-4 w-4 mr-2" />Back to Login</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Head title={`Invitation to ${invitation.workspace.name}`} />
      <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-[#0B0F19]">
        <div className="sm:mx-auto sm:w-full sm:max-w-lg">
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-indigo-600/80 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.2)] border border-indigo-500/30">
              <Building className="h-8 w-8 text-white" />
            </div>
            <h2 className="mt-6 text-3xl font-extrabold text-white">You're Invited!</h2>
            <p className="mt-2 text-sm text-white/50">Join <span className="font-bold text-white">{invitation.workspace.name}</span> on CollabTool</p>
          </div>

          <Card className="shadow-sm border-white/[0.06] bg-white/[0.03] backdrop-blur-xl rounded-2xl">
            <CardHeader className="border-b border-white/[0.06] pb-6">
              <CardTitle className="flex items-center gap-2 text-white"><Building className="h-5 w-5 text-indigo-400" />{invitation.workspace.name}</CardTitle>
              <CardDescription className="text-white/40">{invitation.workspace.description || 'No description provided.'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2"><User className="h-4 w-4 text-white/40" /><span className="text-white/40">Invited by:</span><span className="font-bold text-white">{invitation.inviter.name}</span></div>
                <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-white/40" /><span className="text-white/40">Email:</span><span className="font-bold text-white">{invitation.email}</span></div>
                <div className="flex items-center gap-2"><Badge className="bg-indigo-500/15 text-indigo-400 border border-indigo-500/20">{invitation.role}</Badge><span className="text-white/40">role</span></div>
                <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-white/40" /><span className="text-white/40">Expires:</span><span className="font-bold text-white">{new Date(invitation.expires_at).toLocaleDateString()}</span></div>
              </div>

              <hr className="border-white/[0.06]" />

              {!auth?.user ? (
                <div className="text-center space-y-3">
                  <p className="text-sm font-medium text-white/50">You need to create an account to join this workspace</p>
                  <Button className="w-full h-11 rounded-xl bg-indigo-600/80 hover:bg-indigo-500/80 text-white font-bold border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.2)] transition-all" onClick={handleAccept}>Create Account to Join</Button>
                  <p className="text-xs text-white/40">Already have an account? You'll be able to sign in instead.</p>
                </div>
              ) : auth.user.email === invitation.email ? (
                <div className="text-center space-y-3">
                  <Button className="w-full h-11 rounded-xl bg-indigo-600/80 hover:bg-indigo-500/80 text-white font-bold border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.2)] transition-all" onClick={handleAccept} disabled={loading} size="lg">
                    {loading ? 'Joining Workspace...' : 'Join Workspace'}
                  </Button>
                </div>
              ) : (
                <div className="text-center space-y-3">
                  <p className="text-sm text-red-400">This invitation is for <strong className="text-white">{invitation.email}</strong>, but you're logged in as <strong className="text-white">{auth.user.email}</strong>.</p>
                  <Button variant="secondary" className="w-full bg-white/5 hover:bg-white/10 text-white border border-white/10 h-11 rounded-xl" asChild><Link href={route('logout')}>Log Out & Sign In Again</Link></Button>
                </div>
              )}

              {message && (
                <Alert className={messageType === 'success' ? 'border-emerald-500/20 bg-emerald-500/10' : 'border-red-500/20 bg-red-500/10'}>
                  <div className="flex items-center">
                    {messageType === 'success' ? <CheckCircle className="h-4 w-4 text-emerald-400" /> : <AlertCircle className="h-4 w-4 text-red-500" />}
                    <AlertDescription className={`ml-2 text-sm font-medium ${messageType === 'success' ? 'text-emerald-400' : 'text-red-400'}`}>{message}</AlertDescription>
                  </div>
                </Alert>
              )}
            </CardContent>
          </Card>

          <div className="mt-6 text-center">
            <Button variant="ghost" size="sm" asChild className="text-white/40 hover:text-white hover:bg-white/5 transition-colors">
              <Link href={route('login')}><ArrowLeft className="h-4 w-4 mr-2" />Back to Login</Link>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
