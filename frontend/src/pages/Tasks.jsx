import { useState, useMemo} from "react";
import { CircleOff, Hammer, Plus, Link, Search, Loader2  } from 'lucide-react';
import {Button} from "@/components/ui/button.jsx";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import TaskCard from "@/components/TaskCard.jsx";
import { createTask } from "@/utils/Request.js"
import { toast } from 'sonner';

const Tasks = ({data = [], setAllTask}) => {
    const [open, setOpen] = useState(false);
    const [url, setUrl] = useState('')
    const [priority, setPriority] = useState('Low')
    const [search, setSearch] = useState('')
    const [filterBy, setFilterBy] = useState('all')
    const [sortBy, setSortBy] = useState('name')
    const [creating, setCreating] = useState(false)
    const handleCreateTask = async (e) => {
        e.preventDefault();
        if (!url.trim()) {
            toast.error('Invalid URL', {
                description: 'Please enter a valid YouTube video URL'
            });
            return;
        }
        setCreating(true);
        try{
            const res = await createTask(url, priority, setAllTask)
            setOpen(false);
            setUrl('');
            setPriority('Low');
            toast.success('Task Created', {
                description: 'YouTube video added to your learning list'
            });
        } catch (e) {
            console.log(e)
            toast.error('Creation Failed', {
                description: 'Unable to create task. Please check the URL and try again.'
            });
        }
        setCreating(false);
    };

    const filteredAndSortedTasks = useMemo(() => {
        let filtered = data.filter(task => {
            const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase()) ||
                                task.priority.toLowerCase().includes(search.toLowerCase()) ||
                                (search.toLowerCase() === 'complete' && task.complete === 100) ||
                                (search.toLowerCase() === 'completed' && task.complete === 100);
            
            const matchesFilter = filterBy === 'all' ||
                                (filterBy === 'low' && task.priority.toLowerCase() === 'low') ||
                                (filterBy === 'medium' && task.priority.toLowerCase() === 'medium') ||
                                (filterBy === 'high' && task.priority.toLowerCase() === 'high') ||
                                (filterBy === 'completed' && task.complete === 100) ||
                                (filterBy === 'not-started' && task.complete === 0) ||
                                (filterBy === 'ongoing' && task.complete > 0 && task.complete < 100);
            
            return matchesSearch && matchesFilter;
        });

        return filtered.sort((a, b) => {
            if (sortBy === 'name') return a.title.localeCompare(b.title);
            if (sortBy === 'priority') {
                const priorityOrder = { high: 3, medium: 2, low: 1 };
                return priorityOrder[b.priority.toLowerCase()] - priorityOrder[a.priority.toLowerCase()];
            }
            if (sortBy === 'complete') return b.complete - a.complete;
            return 0;
        });
    }, [data, search, filterBy, sortBy]);
    return (
        <div className="w-full p-6">
         <div className='flex justify-between items-center mb-6'>
             <h1 className="text-3xl font-bold">Watch lists</h1>
             <Dialog
                 open={open}
                 onOpenChange={setOpen}
             >
                 <form >

                     <DialogTrigger asChild>
                         <Button className=" cursor-pointer z-10">
                             <Plus  />
                             Create New Task
                         </Button>
                     </DialogTrigger>
                     <DialogContent
                         onInteractOutside={(e) => {
                             e.preventDefault();
                         }}
                         // showCloseButton={false}
                     >
                         <DialogHeader>
                             <DialogTitle>Create New Task</DialogTitle>
                             <DialogDescription>
                                 Paste the YouTube video link here and select the priority to create a new task
                             </DialogDescription>
                         </DialogHeader>
                        <div>
                           <div className='relative'>
                               <input type="text" onChange={(e) => setUrl(e.target.value)} placeholder="Paste YouTube video link here" className='w-full p-2 border rounded-md mb-4' />
                               <Link className='absolute top-2 right-2 text-neutral-400'/>
                           </div>
                            <Select defaultValue="Low" onValueChange={setPriority}>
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
                        </div>
                         <DialogFooter>
                             <DialogClose asChild>
                                 <Button className='cursor-pointer' variant="outline">Cancel</Button>
                             </DialogClose>
                             <Button className='cursor-pointer' type="submit" onClick={handleCreateTask} disabled={creating}>
                                 {creating ? <Loader2 className="animate-spin w-4 h-4" /> : <Plus className="w-4 h-4" />}
                                 Create Task
                             </Button>
                         </DialogFooter>
                     </DialogContent>
                 </form>
             </Dialog>

         </div>
         
         <div className='flex gap-4 mb-6 flex-wrap'>
             <div className='relative flex-1 min-w-[200px]'>
                 <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4' />
                 <Input 
                     placeholder='Find your tasks'
                     value={search}
                     onChange={(e) => setSearch(e.target.value)}
                     className='pl-10'
                 />
             </div>
             
             <Select value={filterBy} onValueChange={setFilterBy}>
                 <SelectTrigger className='w-[150px]'>
                     <SelectValue />
                 </SelectTrigger>
                 <SelectContent>
                     <SelectItem value='all'>All Tasks</SelectItem>
                     <SelectItem value='low'>Low Priority</SelectItem>
                     <SelectItem value='medium'>Medium Priority</SelectItem>
                     <SelectItem value='high'>High Priority</SelectItem>
                     <SelectItem value='completed'>Completed</SelectItem>
                     <SelectItem value='not-started'>Not Started</SelectItem>
                     <SelectItem value='ongoing'>Ongoing</SelectItem>
                 </SelectContent>
             </Select>
             
             <Select value={sortBy} onValueChange={setSortBy}>
                 <SelectTrigger className='w-[150px]'>
                     <SelectValue />
                 </SelectTrigger>
                 <SelectContent>
                     <SelectItem value='name'>Sort by Name</SelectItem>
                     <SelectItem value='priority'>Sort by Priority</SelectItem>
                     <SelectItem value='complete'>Sort by Progress</SelectItem>
                 </SelectContent>
             </Select>
         </div>
           <div className='w-full h-full overflow-y-auto flex flex-wrap gap-x-6 gap-y-0 justify-center '>
               {
                   filteredAndSortedTasks.length <= 0 ?(
                       <div className='w-full h-full flex justify-center items-center'>
                           <div className='flex flex-col justify-center items-center'>
                               <CircleOff className='w-12 h-12 text-neutral-400'/>
                               <h1 className='text-2xl font-bold text-neutral-400'>{data.length === 0 ? 'No Tasks' : 'No Matching Tasks'}</h1>
                           </div>
                       </div>
                   ) : (
                       filteredAndSortedTasks.map((task, index) => (
                           <TaskCard key={index} data={task} setAllTask={setAllTask}/>
                       )
                    )
                   )
               }
           </div>
        </div>
    );
};

export default Tasks;