import {Card, CardContent, CardFooter, CardHeader, CardTitle} from "@/components/ui/card.jsx";
import {Badge} from "@/components/ui/badge.jsx";
import {CircleCheckBig, Trash  ,CircleFadingArrowUp, CircleOff, Hammer, Youtube, Ellipsis, SaveAll, ChevronUp, ChevronDown, Play, RotateCcw, Loader2 } from "lucide-react";
import {Button} from "@/components/ui/button.jsx";
import {useState} from "react";
import YouTubePlayer from './YouTubePlayer';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {deleteTask} from "@/utils/Request.js";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog.jsx";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select.jsx";
import {Progress} from "@/components/ui/progress.jsx";
import {Label} from "@/components/ui/label.jsx";
import {Input} from "@/components/ui/input.jsx";
import {updateData, UpdateWatchTime, FetchAllTask} from "@/utils/Request.js";
import { toast } from 'sonner';
import { useEffect } from 'react';

const TaskCard = ({data, setAllTask}) => {
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [open, setOpen] = useState(false);
    const [showDurationAlert, setShowDurationAlert] = useState(false);
    const [showPlayer, setShowPlayer] = useState(false);
    const [priority, setPriority] = useState(data.priority.charAt(0).toUpperCase() + data.priority.slice(1));
    const [saving, setSaving] = useState(false);

    // Parse watched time from data
    const parseWatchedTime = (watchedTime) => {
        const match = watchedTime.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
        if (!match) return { hours: 0, minutes: 0, seconds: 0 };
        return {
            hours: parseInt(match[1] || 0),
            minutes: parseInt(match[2] || 0),
            seconds: parseInt(match[3] || 0)
        };
    };

    const [watchTime, setWatchTime] = useState(parseWatchedTime(data.watchedTime || "PT0S"));

    // Update watch time when data changes
    useEffect(() => {
        setWatchTime(parseWatchedTime(data.watchedTime || "PT0S"));
    }, [data.watchedTime]);

    const normalizeTime = (hours, minutes, seconds) => {
        let totalSeconds = hours * 3600 + minutes * 60 + seconds;

        if (totalSeconds > maxDurationSeconds) {
            setShowDurationAlert(true);
            return watchTime; // Return current state if exceeds limit
        }

        // Convert overflow seconds to minutes and hours
        const normalizedHours = Math.floor(totalSeconds / 3600);
        const normalizedMinutes = Math.floor((totalSeconds % 3600) / 60);
        const normalizedSeconds = totalSeconds % 60;

        return {
            hours: normalizedHours,
            minutes: normalizedMinutes,
            seconds: normalizedSeconds
        };
    };

    function convertISO8601Duration(duration) {
        const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
        if (!match) return "00:00";

        const hours = parseInt(match[1] || 0);
        const minutes = (match[2] || 0).toString().padStart(2, '0');
        const seconds = (match[3] || 0).toString().padStart(2, '0');

        return hours > 0 ? `${hours.toString().padStart(2, '0')}:${minutes}:${seconds}` : `${minutes}:${seconds}`;
    }


    function convertToISO8601(hours, minutes, seconds) {
        let iso = 'PT';
        if (hours > 0) iso += `${hours}H`;
        if (minutes > 0) iso += `${minutes}M`;
        if (seconds > 0) iso += `${seconds}S`;
        if (iso === 'PT') iso = 'PT0S';
        return iso;
    }



    const hasChanges = () => {
        const currentWatchedTime = convertToISO8601(watchTime.hours, watchTime.minutes, watchTime.seconds);
        const originalPriority = data.priority.charAt(0).toUpperCase() + data.priority.slice(1);
        return priority !== originalPriority || currentWatchedTime !== (data.watchedTime || 'PT0S');
    };

    function getDurationInSeconds(duration) {
        const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
        if (!match) return 0;
        const hours = parseInt(match[1] || 0);
        const minutes = parseInt(match[2] || 0);
        const seconds = parseInt(match[3] || 0);
        return hours * 3600 + minutes * 60 + seconds;
    }

    function convertWatchTimeToSeconds(watchedTime) {
        const match = watchedTime.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
        if (!match) return 0;
        const hours = parseInt(match[1] || 0);
        const minutes = parseInt(match[2] || 0);
        const seconds = parseInt(match[3] || 0);
        return hours * 3600 + minutes * 60 + seconds;
    }


    const handleSave = async () => {
        setSaving(true);
        const currentWatchedTime = convertToISO8601(watchTime.hours, watchTime.minutes, watchTime.seconds);
        const originalPriority = data.priority.charAt(0).toUpperCase() + data.priority.slice(1);

        const changedData = {};

        if (priority !== originalPriority) {
            changedData.priority = priority;
        }

        if (currentWatchedTime !== (data.watchedTime || 'PT0S')) {
            changedData.watchedTime = currentWatchedTime;
        }

        if (Object.keys(changedData).length > 0) {
            await updateData(data.id, changedData, setAllTask);
            setOpen(false);
        }
        setSaving(false);
    }

    const handleResetProgress = async () => {
        try {
            await UpdateWatchTime(data.id, 'PT0S');
            FetchAllTask(setAllTask);
            toast.success('Progress reset successfully!', {
                description: 'Task progress has been reset to 0%'
            });
        } catch (error) {
            toast.error('Failed to reset progress', {
                description: 'Please try again later'
            });
        }
    };

    const maxDurationSeconds = getDurationInSeconds(data.duration);
    const maxHours = Math.floor(maxDurationSeconds / 3600);
    const maxMinutes = Math.floor((maxDurationSeconds % 3600) / 60);
    const maxSeconds = maxDurationSeconds % 60;

    const priorityMap = {
        high: ' outline-red-500 bg-red-500/20',
        medium: ' outline-orange-500 bg-orange-500/20',
        low: ' outline-green-500 bg-green-500/20'
    }
    return (
        <Card className='max-w-[320px] h-[350px] flex flex-col relative group'>
            <CardHeader className='flex-shrink-0 relative'>
                <CardTitle className='line-clamp-2 text-sm leading-tight'>{data.title}</CardTitle>
                <div className='absolute group-hover:opacity-100 opacity-0 transition-opacity -top-4 right-2'>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Ellipsis className='cursor-pointer' />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="center">
                            <DropdownMenuItem onClick={handleResetProgress}>
                                <RotateCcw className="w-4 h-4 mr-2" />
                                Reset Progress
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setShowDeleteDialog(true)}>
                                <Trash className="w-4 h-4 mr-2" />
                                Delete
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </CardHeader>
            <CardContent className='flex-1'>
                <div className='relative rounded-md overflow-hidden cursor-pointer group'>
                    <div onClick={() => setShowPlayer(true)}>
                        <img src={data.thumbnail?.maxres?.url || data.thumbnail?.high?.url || data.thumbnail?.default?.url} alt="" className='object-cover rounded-md transition-all group-hover:brightness-75' />
                        <div className='absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity'>
                            <div className='bg-black/60 rounded-full p-3'>
                                <Play className='w-8 h-8 text-white fill-white' />
                            </div>
                        </div>
                    </div>
                    <Badge variant='outline' className='absolute bottom-2 right-2 bg-black/60 backdrop-blur text-white border-none'>
                        <Youtube />
                        {convertISO8601Duration(data.duration)}
                    </Badge>
                    {
                        data.complete > 0 && (
                            <Progress value={data.complete} className='absolute bottom-0 left-0 right-0 !rounded-none !h-1 [&>div]:bg-red-500' />
                        )
                    }
                </div>
            </CardContent>
            <CardFooter className='flex justify-between items-center flex-shrink-0'>
                <div className='flex flex-col gap-2 items-start'>
                    <Badge variant='outline' className={`mr-2 outline cursor-default ${priorityMap[data.priority.toLowerCase()]} backdrop-blur-xl rounded-[5px]`}>{data.priority}</Badge>
                    { data.complete === 0 && (
                        <Badge className='!px-0 bg-transparent text-neutral-400 border-none'>
                            <CircleOff />
                            Not Started
                        </Badge>
                    )}
                    {
                        data.complete > 0 && data.complete < 100 && (
                            <Badge className='!px-0 bg-transparent text-orange-300 border-none'>
                                <CircleFadingArrowUp />
                                On going
                            </Badge>
                        )
                    }
                    {
                        data.complete === 100 && (
                            <Badge className='!px-0 bg-transparent text-green-500 border-none'>
                                <CircleCheckBig />
                                Completed
                            </Badge>
                        )
                    }
                </div>
                <div>
                    <Dialog
                        open={open}
                        onOpenChange={setOpen}
                    >
                        <form >
                            <DialogTrigger asChild>
                                <Button className='cursor-pointer text-[12px]'>
                                    <Hammer /> Update Task
                                </Button>
                            </DialogTrigger>
                            <DialogContent
                                onInteractOutside={(e) => {
                                    e.preventDefault();
                                }}
                                // showCloseButton={false}
                            >
                                <DialogHeader>
                                    <DialogTitle>Update Task Status</DialogTitle>
                                    <DialogDescription>Update the priority and watch time for this task.</DialogDescription>
                                </DialogHeader>
                                <div>
                                    <div className='mb-6 mt-3'>
                                        <Label htmlFor='cp' className='flex w-full justify-between'>Progress <span>{data.complete}%</span></Label>
                                        <Progress id='cp' value={data.complete} className='mt-3'/>
                                    </div>

                                    <Select defaultValue={priority} onValueChange={setPriority}>
                                        <SelectTrigger className='w-full'>
                                            <SelectValue placeholder="Select Priority" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectLabel>Priority</SelectLabel>
                                                <SelectItem value="Low">Low</SelectItem>
                                                <SelectItem value="Medium">Medium</SelectItem>
                                                <SelectItem value="High">High</SelectItem>
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>

                                    <div className='mt-6'>
                                        <Label className='text-sm font-medium mb-3 block'>Watch Time</Label>
                                        <div className='flex items-start justify-center gap-2'>
                                            {maxHours > 0 && (
                                                <>
                                                    <div className='flex flex-col items-center'>
                                                        <div className='relative'>
                                                            <Input
                                                                type='number'
                                                                min='0'
                                                                max={maxHours}
                                                                value={watchTime.hours}
                                                                onFocus={(e) => e.target.value === '0' && (e.target.value = '')}
                                                                onChange={(e) => {
                                                                    const hours = parseInt(e.target.value) || 0;
                                                                    const normalized = normalizeTime(hours, watchTime.minutes, watchTime.seconds);
                                                                    setWatchTime(normalized);
                                                                }}
                                                                className='w-16 text-center pr-8 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none'
                                                            />
                                                            <div className='absolute right-1 top-0 h-full flex flex-col'>
                                                                <button
                                                                    type='button'
                                                                    onClick={() => {
                                                                        const normalized = normalizeTime(watchTime.hours + 1, watchTime.minutes, watchTime.seconds);
                                                                        setWatchTime(normalized);
                                                                    }}
                                                                    className='flex-1 flex items-center justify-center hover:bg-muted rounded-sm'
                                                                >
                                                                    <ChevronUp className='h-3 w-3' />
                                                                </button>
                                                                <button
                                                                    type='button'
                                                                    onClick={() => setWatchTime(prev => ({...prev, hours: Math.max(prev.hours - 1, 0)}))}
                                                                    className='flex-1 flex items-center justify-center hover:bg-muted rounded-sm'
                                                                >
                                                                    <ChevronDown className='h-3 w-3' />
                                                                </button>
                                                            </div>
                                                        </div>
                                                        <Label className='text-xs text-muted-foreground mt-1'>Hours</Label>
                                                    </div>
                                                    <span className='text-lg mt-1 font-bold text-muted-foreground'>:</span>
                                                </>
                                            )}
                                            <div className='flex flex-col items-center'>
                                                <div className='relative'>
                                                    <Input
                                                        type='number'
                                                        min='0'
                                                        max='59'
                                                        value={watchTime.minutes}
                                                        onFocus={(e) => e.target.value === '0' && (e.target.value = '')}
                                                        onChange={(e) => {
                                                            const minutes = parseInt(e.target.value) || 0;
                                                            const normalized = normalizeTime(watchTime.hours, minutes, watchTime.seconds);
                                                            setWatchTime(normalized);
                                                        }}
                                                        className='w-16 text-center pr-8 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none'
                                                    />
                                                    <div className='absolute right-1 top-0 h-full flex flex-col'>
                                                        <button
                                                            type='button'
                                                            onClick={() => {
                                                                const normalized = normalizeTime(watchTime.hours, watchTime.minutes + 1, watchTime.seconds);
                                                                setWatchTime(normalized);
                                                            }}
                                                            className='flex-1 flex items-center justify-center hover:bg-muted rounded-sm'
                                                        >
                                                            <ChevronUp className='h-3 w-3' />
                                                        </button>
                                                        <button
                                                            type='button'
                                                            onClick={() => setWatchTime(prev => ({...prev, minutes: Math.max(prev.minutes - 1, 0)}))}
                                                            className='flex-1 flex items-center justify-center hover:bg-muted rounded-sm'
                                                        >
                                                            <ChevronDown className='h-3 w-3' />
                                                        </button>
                                                    </div>
                                                </div>
                                                <Label className='text-xs text-muted-foreground mt-1'>Minutes</Label>
                                            </div>
                                            <span className='text-lg mt-1 font-bold text-muted-foreground'>:</span>
                                            <div className='flex flex-col items-center'>
                                                <div className='relative'>
                                                    <Input
                                                        type='number'
                                                        min='0'
                                                        max='59'
                                                        value={watchTime.seconds}
                                                        onFocus={(e) => e.target.value === '0' && (e.target.value = '')}
                                                        onChange={(e) => {
                                                            const seconds = parseInt(e.target.value) || 0;
                                                            const normalized = normalizeTime(watchTime.hours, watchTime.minutes, seconds);
                                                            setWatchTime(normalized);
                                                        }}
                                                        className='w-16 text-center pr-8 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none'
                                                    />
                                                    <div className='absolute right-1 top-0 h-full flex flex-col'>
                                                        <button
                                                            type='button'
                                                            onClick={() => {
                                                                const normalized = normalizeTime(watchTime.hours, watchTime.minutes, watchTime.seconds + 1);
                                                                setWatchTime(normalized);
                                                            }}
                                                            className='flex-1 flex items-center justify-center hover:bg-muted rounded-sm'
                                                        >
                                                            <ChevronUp className='h-3 w-3' />
                                                        </button>
                                                        <button
                                                            type='button'
                                                            onClick={() => setWatchTime(prev => ({...prev, seconds: Math.max(prev.seconds - 1, 0)}))}
                                                            className='flex-1 flex items-center justify-center hover:bg-muted rounded-sm'
                                                        >
                                                            <ChevronDown className='h-3 w-3' />
                                                        </button>
                                                    </div>
                                                </div>
                                                <Label className='text-xs text-muted-foreground mt-1'>Seconds</Label>
                                            </div>
                                        </div>
                                    </div>

                                </div>
                                <DialogFooter>
                                    <DialogClose asChild>
                                        <Button className='cursor-pointer' variant="outline">Cancel</Button>
                                    </DialogClose>
                                    <Button className='cursor-pointer' type="button" onClick={handleSave} disabled={!hasChanges() || saving}>
                                        {saving ? <Loader2 className="animate-spin w-4 h-4" /> : <SaveAll className="w-4 h-4" />}
                                        Save
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </form>
                    </Dialog>
                </div>
            </CardFooter>

            <AlertDialog open={showDurationAlert} onOpenChange={setShowDurationAlert}>
                <AlertDialogContent className='border border-orange-500/60 '>
                    <AlertDialogHeader>
                        <AlertDialogTitle className='text-orange-600'>Not Able to Change Duration</AlertDialogTitle>
                        <AlertDialogDescription className='text-orange-500/60'>
                            The max duration of video is {convertISO8601Duration(data.duration)}. You cannot enter more than the duration.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel asChild>
                            <Button className='cursor-pointer !bg-orange-500/10 !text-orange-600 border border-orange-500'>OK</Button>
                        </AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure to delete this task?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This task will permanently delete from your
                            account and remove your data from our servers.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deleteTask(data.id, setAllTask)}>Continue</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <YouTubePlayer 
                task={data}
                isOpen={showPlayer}
                onClose={() => setShowPlayer(false)}
                setAllTask={setAllTask}
                onWatchTimeUpdate={(updatedTask) => {
                    if (setAllTask && updatedTask) {
                        setAllTask(prev => prev.map(task => 
                            task.id === data.id ? updatedTask : task
                        ));
                    }
                }}
            />
        </Card>
    );
};

export default TaskCard;