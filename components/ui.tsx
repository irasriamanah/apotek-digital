"use client";

import React from "react";

const THEME = {
  bg: "#FFF4EA",
  orange: "#F28A2E",
};

type ClassNameProp = { className?: string };

export function Card({
  children,
  className = "",
}: { children: React.ReactNode } & ClassNameProp) {
  return (
    <div
      className={
        "rounded-[28px] border border-white/60 bg-white/70 backdrop-blur shadow-[0_14px_40px_rgba(255,140,0,0.12)] " +
        className
      }
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle = null,
  className = "",
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode | null;
  className?: string;
}) {
  return (
    <div className={"p-4 border-b border-white/60 " + className}>
      <div className="text-lg font-extrabold text-slate-800">{title}</div>
      {subtitle ? <div className="text-sm text-slate-600">{subtitle}</div> : null}
    </div>
  );
}

export function CardBody({
  children,
  className = "",
}: { children: React.ReactNode } & ClassNameProp) {
  return <div className={"p-4 " + className}>{children}</div>;
}

export function Button({
  children,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      className={
        "inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 font-semibold " +
        "bg-gradient-to-r from-[#FFB35A] to-[#F47B20] text-white " +
        "shadow-[0_12px_30px_rgba(244,123,32,0.25)] hover:shadow-[0_16px_40px_rgba(244,123,32,0.35)] " +
        "transition active:translate-y-[1px] disabled:opacity-60 disabled:cursor-not-allowed " +
        className
      }
      {...props}
    >
      {children}
    </button>
  );
}

export function Input({
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { className?: string }) {
  return (
    <input
      className={
        "w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2 outline-none " +
        "focus:ring-2 focus:ring-[#FFB35A]/40 focus:border-[#FFB35A] " +
        "placeholder:text-slate-400 " +
        className
      }
      {...props}
    />
  );
}

export function Label({
  children,
  className = "",
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement> & {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={"text-sm font-medium text-slate-700 " + className} {...props}>
      {children}
    </label>
  );
}

export function Select({
  className = "",
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <select
      className={
        "w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2 outline-none " +
        "focus:ring-2 focus:ring-[#FFB35A]/40 focus:border-[#FFB35A] " +
        className
      }
      {...props}
    >
      {children}
    </select>
  );
}

export function Table({
  children,
  className = "",
}: { children: React.ReactNode } & ClassNameProp) {
  return (
    <div
      className={
        "overflow-auto rounded-[28px] border border-white/60 bg-white/70 backdrop-blur " +
        "shadow-[0_14px_40px_rgba(255,140,0,0.10)] " +
        className
      }
    >
      {children}
    </div>
  );
}

export function Th({
  children,
  className = "",
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement> & {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <th
      className={
        "text-left text-xs font-bold uppercase tracking-wide text-[#F28A2E] px-3 py-3 " +
        "bg-gradient-to-r from-[#FFF3E6] to-[#FFE8D1] border-b border-white/60 " +
        className
      }
      {...props}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  className = "",
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement> & {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <td
      className={"px-3 py-3 border-t border-white/60 text-sm text-slate-700 " + className}
      {...props}
    >
      {children}
    </td>
  );
}
