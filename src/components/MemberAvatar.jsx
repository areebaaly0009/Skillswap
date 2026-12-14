import React from "react";

export function MemberAvatar({ member, size = "md" }) {
  const sizeClasses = {
    sm: "h-7 w-7 text-xs",
    md: "h-9 w-9 text-sm",
    lg: "h-11 w-11 text-base",
  };

  if (!member) {
    return (
      <div
        className={`${sizeClasses[size]} rounded-full bg-slate-500/30 flex items-center justify-center font-bold text-white`}
      >
        ?
      </div>
    );
  }

  return (
    <div
      className={`${sizeClasses[size]} rounded-full bg-gradient-to-br ${member.gradient} flex items-center justify-center font-bold text-white shadow-md shrink-0 ring-2 ring-white/25`}
      aria-hidden="true"
    >
      {member.initials}
    </div>
  );
}
