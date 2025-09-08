import { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { RotateCcw } from 'lucide-react';
import { UpdateWatchTime, FetchAllTask } from '@/utils/Request';
import { toast } from 'sonner';

const YouTubePlayer = ({ task, isOpen, onClose, onWatchTimeUpdate, setAllTask }) => {
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [player, setPlayer] = useState(null);
  const intervalRef = useRef(null);
  const playerRef = useRef(null);

  useEffect(() => {
    if (task.duration) {
      setDuration(parseISO8601ToSeconds(task.duration));
    }
    if (task.watchedTime && task.watchedTime !== 'PT0S') {
      setCurrentTime(parseISO8601ToSeconds(task.watchedTime));
    }
  }, [task]);

  useEffect(() => {
    if (isOpen) {
      // Load YouTube iframe API
      if (!window.YT) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
        
        window.onYouTubeIframeAPIReady = () => {
          setTimeout(() => initializePlayer(), 100);
        };
      } else {
        setTimeout(() => initializePlayer(), 100);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isOpen, task.id]);

  const initializePlayer = () => {
    // Clear existing player first
    if (playerRef.current) {
      try {
        playerRef.current.destroy();
      } catch (e) {}
      playerRef.current = null;
    }

    const playerElement = document.getElementById('youtube-player');
    if (!playerElement) return;

    const startTime = task.watchedTime && task.watchedTime !== 'PT0S' 
      ? parseISO8601ToSeconds(task.watchedTime) 
      : 0;

    const ytPlayer = new window.YT.Player('youtube-player', {
      height: '400',
      width: '100%',
      videoId: task.id,
      playerVars: {
        start: startTime,
        autoplay: 0,
        controls: 1,
        rel: 0,
        modestbranding: 1,
        origin: window.location.origin,
      },
      events: {
        onReady: (event) => {
          setPlayer(event.target);
          setDuration(event.target.getDuration());
          startTimeTracking(event.target);
        },
        onStateChange: (event) => {
          if (event.data === window.YT.PlayerState.PLAYING) {
            startTimeTracking(event.target);
          } else {
            stopTimeTracking();
          }
        }
      }
    });
    
    playerRef.current = ytPlayer;
  };

  const startTimeTracking = (ytPlayer) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    intervalRef.current = setInterval(() => {
      if (ytPlayer && ytPlayer.getCurrentTime) {
        const time = ytPlayer.getCurrentTime();
        setCurrentTime(time);
      }
    }, 50);
  };

  const stopTimeTracking = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const handleClose = async () => {
    // Save progress when closing
    if (currentTime > 0) {
      const watchTimeISO = secondsToISO8601(Math.floor(currentTime));
      try {
        const updatedTask = await UpdateWatchTime(task.id, watchTimeISO);
        if (setAllTask) {
          FetchAllTask(setAllTask);
        }
        onWatchTimeUpdate(updatedTask);
        toast.success('Progress Saved', {
          description: 'Your watch progress has been saved'
        });
      } catch (error) {
        console.error('Failed to save progress on close:', error);
        toast.error('Save Failed', {
          description: 'Unable to save progress. Please try again.'
        });
      }
    }
    
    // Cleanup player
    if (playerRef.current) {
      try {
        playerRef.current.destroy();
      } catch (e) {}
      playerRef.current = null;
    }
    stopTimeTracking();
    setPlayer(null);
    onClose();
  };

  const saveWatchTime = async () => {
    if (currentTime > 0) {
      const watchTimeISO = secondsToISO8601(Math.floor(currentTime));
      try {
        const updatedTask = await UpdateWatchTime(task.id, watchTimeISO);
        if (setAllTask) {
          FetchAllTask(setAllTask);
        }
        onWatchTimeUpdate(updatedTask);
        toast.success('Progress Saved', {
          description: 'Your watch progress has been saved manually'
        });
      } catch (error) {
        toast.error('Save Failed', {
          description: 'Unable to save progress. Please try again.'
        });
      }
    }
  };

  const parseISO8601ToSeconds = (duration) => {
    const match = duration.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
    if (!match) return 0;
    const hours = parseInt(match[1] || 0);
    const minutes = parseInt(match[2] || 0);
    const seconds = parseInt(match[3] || 0);
    return hours * 3600 + minutes * 60 + seconds;
  };

  const secondsToISO8601 = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    let result = 'PT';
    if (hours > 0) result += `${hours}H`;
    if (minutes > 0) result += `${minutes}M`;
    if (seconds > 0) result += `${seconds}S`;
    return result === 'PT' ? 'PT0S' : result;
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const resetProgress = async () => {
    try {
      const updatedTask = await UpdateWatchTime(task.id, 'PT0S');
      setCurrentTime(0);
      if (setAllTask) {
        FetchAllTask(setAllTask);
      }
      onWatchTimeUpdate(updatedTask);
      // Reset player to beginning
      if (playerRef.current && playerRef.current.seekTo) {
        playerRef.current.seekTo(0);
      }
      toast.success('Progress Reset', {
        description: 'Video progress has been reset to the beginning'
      });
    } catch (error) {
      toast.error('Reset Failed', {
        description: 'Unable to reset progress. Please try again.'
      });
    }
  };



  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent 
        className="max-w-4xl max-h-[90vh] overflow-y-auto"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">{task.title}</DialogTitle>
          <DialogDescription>
            Watch your learning video with automatic progress tracking
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="aspect-video bg-black rounded-lg overflow-hidden">
            <div id="youtube-player" key={task.id} className="w-full h-full"></div>
          </div>

        </div>
      </DialogContent>
    </Dialog>
  );
};

export default YouTubePlayer;