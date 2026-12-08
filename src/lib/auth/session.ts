export const finalizeOption = {
  navigate: ({ session }: { session: { currentTask?: unknown } | null }) => {
    if (session?.currentTask)
      console.warn("Unhandled clerk session task", session.currentTask);
  },
};
