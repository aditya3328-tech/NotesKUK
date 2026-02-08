
'use client';

export const getYouTubeId = (url: string): string | null => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2] && match[2].length === 11) ? match[2] : null;
};

export type Video = {
  id: string;
  title: string;
  youtubeUrl: string;
  youtubeId?: string | null;
  thumbnailUrl?: string;
  subjectName?: string;
  duration: string;
};

const videos: Omit<Video, 'youtubeId' | 'thumbnailUrl'>[] = [
  {
    id: '1',
    title: 'Functions in C++ in 1 Shot',
    youtubeUrl: 'https://www.youtube.com/watch?v=mlIUKyZIUUU',
    subjectName: 'CSE',
    duration: '1:30:00'
  },
  {
    id: '2',
    title: 'Introduction to DBMS',
    youtubeUrl: 'https://www.youtube.com/watch?v=T1fkvT1uPj8',
    subjectName: 'CSE',
    duration: '25:10'
  },
  {
    id: '3',
    title: 'L-1 | Introduction to Operating System',
    youtubeUrl: 'https://www.youtube.com/watch?v=UmnCZ7-9yDY',
    subjectName: 'CSE',
    duration: '45:55'
  },
  {
    id: '4',
    title: 'What is SOFTWARE ENGINEERING?',
    youtubeUrl: 'https://www.youtube.com/watch?v=xw_OuOhjauw',
    subjectName: 'CSE',
    duration: '15:20'
  },
  {
    id: '5',
    title: 'Introduction to Object Oriented Programming',
    youtubeUrl: 'https://www.youtube.com/watch?v=9kuynHcM3UA',
    subjectName: 'CSE',
    duration: '35:45'
  },
  {
    id: '6',
    title: 'DAA One Shot Video',
    youtubeUrl: 'https://www.youtube.com/watch?v=z6DY_YSdyww',
    subjectName: 'CSE',
    duration: '5:30:00'
  },
  {
    id: '7',
    title: 'Complete C Programming',
    youtubeUrl: 'https://www.youtube.com/watch?v=irqbmMNs2Bo',
    subjectName: 'CSE',
    duration: '10:00:00'
  },
  {
    id: '8',
    title: 'Complete DBMS One Shot Video',
    youtubeUrl: 'https://www.youtube.com/watch?v=YRnjGeQbsHQ',
    subjectName: 'CSE',
    duration: '5:02:49'
  }
];

export const videosData: Video[] = videos.map(video => {
    const youtubeId = getYouTubeId(video.youtubeUrl);
    return {
        ...video,
        youtubeId,
        thumbnailUrl: youtubeId ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg` : undefined,
    };
});
