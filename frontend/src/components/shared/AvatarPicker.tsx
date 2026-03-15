"use client";
import Image from "next/image";

const AVATARS = [
  "🦁", "🐯", "🦊", "🐺", "🐻", "🐼", "🦄", "🐲",
  "🚀", "⭐", "🌈", "🎮", "🎨", "🎵", "🌟", "💎",
];

interface Props {
  selected: string;
  onChange: (avatar: string) => void;
}

export function AvatarPicker({ selected, onChange }: Props) {
  return (
    <div className="grid grid-cols-8 gap-2">
      {AVATARS.map((a) => (
        <button key={a} onClick={() => onChange(a)}
          className={`w-10 h-10 rounded-xl text-2xl flex items-center justify-center transition-all border-2
            ${selected === a ? "border-purple-500 bg-purple-50 scale-110" : "border-transparent hover:border-gray-300 hover:bg-gray-50"}`}>
          {a}
        </button>
      ))}
    </div>
  );
}

export function Avatar({ avatar, size = 40 }: { avatar: string; size?: number }) {
  const isEmoji = /\p{Emoji}/u.test(avatar);
  if (isEmoji) {
    return (
      <div className="rounded-full bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center border-2 border-white shadow"
        style={{ width: size, height: size, fontSize: size * 0.55 }}>
        {avatar}
      </div>
    );
  }
  return <Image src={avatar} alt="avatar" width={size} height={size} className="rounded-full border-2 border-white shadow" />;
}
