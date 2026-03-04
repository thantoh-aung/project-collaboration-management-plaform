import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { User, Rocket, AlertCircle } from "lucide-react";

export default function RecruitConfirmationModal({ isOpen, onClose, onConfirm, freelancerName, projectTitle, submitting }) {
    return (
        <Dialog open={isOpen} onOpenChange={(open) => !submitting && !open && onClose()}>
            <DialogContent className="sm:max-w-[450px] bg-[#0B0F14]/95 backdrop-blur-xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.6)] rounded-3xl p-0 overflow-hidden">
                <div className="bg-indigo-600/10 p-6 flex flex-col items-center gap-4 text-center border-b border-white/5">
                    <div className="h-16 w-16 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 shadow-inner">
                        <Rocket className="h-8 w-8 text-indigo-400" />
                    </div>
                    <div>
                        <DialogTitle className="text-2xl font-black text-white tracking-tight">Start Project?</DialogTitle>
                        <DialogDescription className="text-indigo-400/60 font-medium text-sm mt-1 uppercase tracking-widest">Workspace Creation</DialogDescription>
                    </div>
                </div>

                <div className="p-8 space-y-6">
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
                        <div className="flex items-start gap-4">
                            <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/10 shrink-0">
                                <User className="h-5 w-5 text-white/40" />
                            </div>
                            <p className="text-white/70 leading-relaxed">
                                You are about to select <span className="text-white font-bold">{freelancerName}</span> for the project <span className="text-white font-bold">{projectTitle}</span>.
                            </p>
                        </div>

                        <div className="flex items-start gap-4">
                            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/10 shrink-0">
                                <AlertCircle className="h-5 w-5 text-emerald-400" />
                            </div>
                            <p className="text-white/40 text-sm leading-relaxed">
                                This will create a workspace and mark the project as <span className="text-emerald-400 font-semibold">"In Progress"</span>.
                            </p>
                        </div>
                    </div>

                    <p className="text-center text-white/60 font-bold">Are you sure?</p>
                </div>

                <DialogFooter className="p-6 pt-0 flex gap-3 sm:gap-3">
                    <Button
                        variant="ghost"
                        onClick={onClose}
                        disabled={submitting}
                        className="flex-1 h-12 rounded-xl text-white/40 hover:text-white hover:bg-white/5 font-bold transition-all"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={onConfirm}
                        disabled={submitting}
                        className="flex-1 h-12 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black shadow-lg shadow-indigo-600/20 active:scale-95 transition-all"
                    >
                        {submitting ? "Starting..." : "Confirm & Start"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
