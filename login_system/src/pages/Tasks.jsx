import { checkAuth, createNotification } from "../services/api";
import { logout } from "../services/api";
import SideBarItem from "../components/SideBarItem";
import { useEffect, useContext, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, Star } from "lucide-react";
import userImg from "../assets/userImg.png";
import { AuthContext } from "../context/authContext";
import SideBarMobile from "../components/SideBarMobile";
import { Circle } from "lucide-react";
import { Trash2 } from "lucide-react";
import { CircleCheckBig } from "lucide-react";
import NotificationBell from "../components/NotificationBell";
import {
  Bell,
  UserCircle,
  Zap,
  LogOut,
  ShieldQuestionMark,
  Shield,
  ClipboardList,
  User,
  LayoutDashboard,
  ChevronDown,
  Search,
  MoreHorizontal,
  CircleHelp
} from "lucide-react";
import Drawer from "@mui/material/Drawer";
import { useNotifications } from "../context/useNotifications";

function ensureTaskIds(tasks) {
  return tasks.map((task) => ({
    ...task,
    id: task.id || crypto.randomUUID(),
    notifiedDate: task.notifiedDate || "",
  }));
}

function getExpiredTasks(tasks, today) {
  return tasks.filter(
    (task) =>
      task.id &&
      task.date &&
      task.date < today &&
      !task.isCompleted &&
      task.notifiedDate !== task.date,
  );
}

function markTaskNotified(tasks, taskId, date) {
  return tasks.map((task) =>
    task.id === taskId && task.date === date
      ? { ...task, notifiedDate: date }
      : task,
  );
}

function Tasks() {
  const navigate = useNavigate();
  const { user, timeLogged, imgUser } = useContext(AuthContext);
  const { loadNotifications } = useNotifications();
  const [showInput, setShowInput] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [moreOpen, setMoreOpen] = useState(false)
  const [tasks, setTasks] = useState(() => {
    const SavedTasks = localStorage.getItem("lista_tarefas");
    return SavedTasks ? ensureTaskIds(JSON.parse(SavedTasks)) : [];
  });

  const desktopInputRef = useRef(new Map());
  const mobileInputRef = useRef(new Map());

  useEffect(() => {
    async function verifyUser() {
      try {
        await checkAuth();
      } catch {
        navigate("/");
      }
    }

    verifyUser();
  }, [navigate]);

  async function handleLogoutClick() {
    try {
      await logout();
      alert(`You logged out with success`);
      navigate("/");
    } catch (err) {
      console.log(err);
    }
  }
  function handleDashboard() {
    navigate("/dashboard");
  }
  function handleMyProfile() {
    navigate("/myProfile");
  }
  function handleSecurity() {
    navigate("/security");
  }
  function handleHelp() {
    navigate("/help");
  }
  function onAddTask(inputValue) {
    const textLimpo = inputValue.trim();
    if (textLimpo.length >= 5) {
      setTasks([
        ...tasks,
        {
          id: crypto.randomUUID(),
          text: textLimpo,
          date: "",
          important: false,
          isCompleted: false,
          notifiedDate: "",
        },
      ]);
      setInputValue("");
      setShowInput(false);
    }
  }
  function onChangeTask(newTask, index) {
    if (!newTask.trim()) {
      return;
    }
    const changeTask = tasks.map((currentTask, indexTask) => {
      if (index === indexTask) {
        return { ...currentTask, text: newTask };
      }
      return currentTask;
    });

    setTasks(changeTask);
  }
  useEffect(() => {
    localStorage.setItem("lista_tarefas", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    const now = new Date();
    const today = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-");
    const taskNotify = getExpiredTasks(tasks, today);

    async function notify() {
      for (const task of taskNotify) {
        try {
          await createNotification({
            title: task.text,
            message: "Your task has expired as the expiry date has passed",
            type: "tasks",
          });
          await loadNotifications();
          setTasks((currentTasks) =>
            markTaskNotified(currentTasks, task.id, task.date),
          );
        } catch (error) {
          console.error("Could not create expired-task notification:", error);
        }
      }
    }

    if (taskNotify.length > 0) {
      notify();
    }
  }, [tasks, loadNotifications]);

  function handleDateChange(newDate, index) {
    if (!newDate.trim()) {
      return;
    }
    const changeDate = tasks.map((currentDate, indexDate) => {
      if (index === indexDate) {
        return { ...currentDate, date: newDate };
      }
      return currentDate;
    });
    setTasks(changeDate);
  }
  function toggleImportant(task, index) {
    const changeTask = [...tasks];
    changeTask[index].important = !changeTask[index].important;
    if (changeTask[index].important === true) {
      const extractTask = changeTask.splice(index, 1)[0];
      changeTask.unshift(extractTask);
      changeTask[0].important = true;
    }
    setTasks(changeTask);
  }
  function toggleCompleted(index) {
    const completed = tasks.map((task, i) => {
      if (index === i) {
        return { ...task, isCompleted: !task.isCompleted };
      }
      return task;
    });
    setTasks(completed);
  }
  const deleteTask = (index) => {
    setTasks(tasks.filter((_, i) => i !== index));
  };

  return (
    <>
      {/* Menu PC */}
      <div className="relative w-full min-h-dvh hidden lg:block bg-[#2D3035] overflow-x-hidden overflow-y-auto ">
        <nav className="fixed top-0 left-0 z-10 w-screen  lg:flex justify-end">
          <div
            className=" fixed bg-[#1A1C20] w-full lg:flex justify-between
             h-18 2xl:h-25 items-center rounded-t-lg border-b border-gray-700 z-10"
          >
            <h1 className="flex relative items-center text-gray-200 text-fluid-title">
              <Zap className="2xl:w-10 2xl:h-10 relative mr-1 ml-5" />
              <span className="font-extrabold ">Login</span>System
            </h1>
            <div className="absolute left-1/4 xl:left-[22%] 2xl:left-100">
              <span className="text-gray-500 text-fluid-nav">
                Dashboard {">"}{" "}
                <span className="text-white">Tasks</span>
              </span>
            </div>
            <div className="flex items-center lg:gap-1.5 2xl:gap-8 min-[3840px]:gap-12">
              <div className="flex items-center relative">
                <Search
                  className="text-[#9CA3AF] w-5 2xl:w-6.5 2xl:h-6.5 2xl:left-8.5 left-8
                              relative z-1 bg-none"
                />
                <input
                  type="text"
                  placeholder="Search"
                  className="w-60 2xl:w-140 2xl:h-14 h-10 pl-10 relative
                   border-[#3d4044] border rounded-lg
                   bg-[#2D3035] outline-0 text-gray-100 text-fluid-nav"
                />
              </div>
              <NotificationBell />
              <img src={imgUser || userImg}
                className="w-10.5 h-10.5 2xl:w-14.5 2xl:h-14.5 rounded-4xl"
                alt="profile picture" />
              <div className="flex flex-col">
                <span className="text-white text-fluid-nav">{user}</span>
                <span className="text-gray-400 text-fluid-base">
                  Logado há {timeLogged}{" "}
                </span>
              </div>
              <ChevronDown className="text-white mr-4 2xl:w-10 2xl:h-10" />
            </div>
          </div>
        </nav>
        <nav
          className="fixed left-0 top-18 2xl:top-25 w-65 2xl:min-w-100 min-h-[calc(100dvh-4.5rem)] flex flex-col justify-center
           pl-5 border-r
         border-gray-600 text-white bg-[#1A1C20] 
          z-10
           "
        >
          <div className=" flex flex-col items-center   relative ">
            <SideBarItem onClick={() => handleDashboard()}>
              <LayoutDashboard className="mr-3 2xl:h-8 2xl:w-8" />
              General
            </SideBarItem>
            <SideBarItem onClick={() => handleMyProfile()}>
              <User className="mr-4 2xl:h-8 2xl:w-8" />
              My Profile
            </SideBarItem>
            <SideBarItem>
              <ClipboardList className="mr-4 2xl:h-8 2xl:w-8" />
              Tasks
            </SideBarItem>
            <SideBarItem onClick={() => handleSecurity()}>
              <Shield className="mr-4 2xl:h-8 2xl:w-8" />
              Security
            </SideBarItem>
            <SideBarItem onClick={() => handleHelp()}>
              <ShieldQuestionMark className="mr-4 2xl:h-8 2xl:w-8" />
              Help
            </SideBarItem>
            <SideBarItem onClick={() => handleLogoutClick()}>
              <LogOut className="mr-4 2xl:h-8 2xl:w-8" />
              Logout
            </SideBarItem>
          </div>
        </nav>
        <main className="relative mt-15 2xl:mt-25">
          <div className="px-6 lg:ml-65 2xl:ml-100 ">
            <div className="w-full h-full hidden lg:flex justify-start relative ">
              {!showInput ? (
                <button
                  className=" w-55 h-10 pl-2 pr-2 text-xl border 
                top-8 relative rounded-xl bg-[#6366F1] border-[#4F46E5]
                 text-[#FFFFFF]  cursor-pointer 
                 hover:bg-[#1F2937] hover:text-white"
                  onClick={() => setShowInput(true)}
                >
                  Add a new task
                </button>
              ) : (
                <>
                  <div className="w-80 ml-1 top-8 relative text-lg ">
                    <input
                      className="w-80 ml-4 mb-2  pl-4 pt-2 pb-1 bg-[#6366F1]
                     hover:border-[#4F46E5] hover:border rounded-xl 
                    placeholder:text-white text-[#ffffff] outline-none
                    hover:bg-[#1F2937] hover:placeholder:text-white
                     hover:text-white  cursor-pointer"
                      value={inputValue}
                      min={5}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder="Enter your task"
                    />
                    <button
                      onClick={() => onAddTask(inputValue)}
                      className=" w-20 relative p-1 bg-[#6366F1] 
                    ml-5 mr-5 rounded-xl
                   text-white hover:bg-[#1F2937] hover:border-[#6366F1] hover:border
                    cursor-pointer"
                    >
                      Add
                    </button>
                    <button
                      className=" w-20 relative bg-red-400 p-1 
                    rounded-xl text-[#1F2937]  cursor-pointer hover:text-red-400 hover:bg-[#1F2937]
                     hover:border-[#6366F1] hover:border"
                      onClick={() => setShowInput(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </>
              )}
            </div>
            <article
              className="w-full max-w-6xl text-white flex justify-center flex-col 
            pt-5 mt-8 relative text-2xl"
            >
              <div
                className="w-full relative mx-auto pt-2 pb-5 bg-[#494e57] 
              rounded-2xl"
              >
                <div
                  className=" grid grid-cols-4 gap-4 px-6 py-2
               border-b border-[#1a1c1f] font-semibold text-white"
                >
                  <div className=" flex justify-start relative left-3 ">
                    <span>Title</span>
                  </div>
                  <div className="flex justify-center relative left-8">
                    <span>Expiration Date</span>
                  </div>
                  <div className="flex justify-center relative left-8">
                    <span>Important</span>
                  </div>
                  <div className="flex justify-center">
                    <span>Action</span>
                  </div>
                </div>
                <div>
                  {tasks.length === 0 ? (
                    <div className="text-left ml-4  py-1.5 h-8 items-center text-gray-400">
                      Add a task
                    </div>
                  ) : (
                    tasks.map((task, index) => (
                      <div
                        className="grid grid-cols-4 gap-4 px-6 items-center
                         border-b border-[#1a1c1f] "
                        key={index}
                      >
                        <div className="flex justify-start w-full min-w-0">
                          <button
                            onClick={() => toggleCompleted(index)}
                            className="relative right-5 ml-0.5  cursor-pointer "
                          >
                            {!task.isCompleted ? (
                              <Circle />
                            ) : (
                              <CircleCheckBig />
                            )}
                          </button>
                          <input
                            className={` lg:w-[19.5dvw] min-[1200px]:w-[22dvw]   p-2  m-1 outline-0 rounded-xl hover:border-2 relative 
                            right-5.5
                             hover:border-gray-200 bg-transparent text-white ${!task.isCompleted ? "" : "line-through"}`}
                            type="text"
                            value={task.text}
                            onChange={(e) =>
                              onChangeTask(e.target.value, index)
                            }
                          />
                        </div>
                        <div className="flex justify-center items-center  relative left-8.5">
                          <div
                            className="w-full flex items-center 
                          justify-center
                           text-center"
                          >
                            <input
                              onClick={() => {
                                const inputOpen = desktopInputRef.current.get(index);
                                if (inputOpen) {
                                  inputOpen.showPicker();
                                }
                              }}
                              ref={(element) => {
                                if (element) {
                                  desktopInputRef.current.set(index, element);
                                } else {
                                  desktopInputRef.current.delete(index);
                                }
                              }}
                              value={task.date}
                              onChange={(e) =>
                                handleDateChange(e.target.value, index)
                              }
                              className={`min-w-40 w-40 max-w-42
                                 cursor-pointer bg-transparent 
                                 outline-none ${!task.date ? "[&::-webkit-datetime-edit]:hidden" : ""} 
                                 [&::-webkit-calendar-picker-indicator]:hidden`}
                              type="date"
                            />
                            <CalendarDays
                              onClick={() => {
                                const inputOpen = desktopInputRef.current.get(index);
                                if (inputOpen) {
                                  inputOpen.showPicker();
                                }
                              }}
                              size={20}
                              className="shrink-0 relative text-blue-500 right-2 "
                            />
                          </div>
                        </div>
                        <div className="flex justify-center relative left-8">
                          <button
                            onClick={() => toggleImportant(task, index)}
                            className="cursor-pointer"
                          >
                            {!task.important ? (
                              <Star />
                            ) : (
                              <Star className="fill-yellow-300" />
                            )}
                          </button>
                        </div>
                        <div className="flex justify-center">
                          <button
                            onClick={() => deleteTask(index)}
                            className="cursor-pointer"
                          >
                            <Trash2 className="text-[#E60000]" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </article>
          </div>
        </main>
      </div>
      {/* menu MOBILE*/}
      <div className="w-full h-dvh lg:hidden overflow-x-hidden overflow-y-auto bg-[#2D3035]">
        <nav className="w-full lg:hidden  flex justify-center">
          <div
            className="bg-[#1A1C20] w-full flex justify-between
             h-18 items-center rounded-t-lg -translate-x-0.5  border-b  border-gray-700 text-gray-200 "
          >
            <div className=" flex ml-1.5">
              <h1 className="flex relative text-2xl  justify-center items-center">
                <Zap className="relative mr-1 ml-1 " />
                <span className="font-extrabold">Login</span>System
              </h1>
            </div>
            <div className="flex shrink-0 items-center gap-0 self-center">
              <button type="button" aria-label="Buscar" className="flex h-10 w-10
                items-center justify-center rounded-xl text-gray-400 
                transition-colors hover:bg-white/5 hover:text-white">
                <Search className="h-5 w-5" />
              </button>
              <NotificationBell />
              <div className="flex h-10 w-10 items-center justify-center">
                <img className="h-8 w-8 -translate-y-0.5 rounded-full object-cover sm:h-9 sm:w-9 
                           lg:translate-y-0" src={imgUser || userImg} alt="Imagem do perfil" />
              </div>
            </div>
          </div>
        </nav>
        <main className="lg:hidden w-full overflow-x-hidden">
          <div className="w-full sm:w-60 h-full flex lg:hidden justify-end md:justify-start sm:pl-5 pr-5 relative ">
            {!showInput ? (
              <button
                className=" w-45 h-10 pl-2 pr-2 s text-xl border
                  top-8 relative rounded-xl bg-[#6366F1] border-[#4F46E5]
                   text-[#FFFFFF]  cursor-pointer
                   hover:bg-[#1F2937] hover:text-white"
                onClick={() => setShowInput(true)}
              >
                Add a new task
              </button>
            ) : (
              <>
                <div className="w-90 ml-1 top-8 relative text-lg ">
                  <input
                    className="w-70 sm:w-70 ml-4 mb-2  pl-4 pt-2 pb-1 bg-[#6366F1]
                       hover:border-[#4F46E5] hover:border rounded-xl
                      placeholder:text-white text-[#ffffff] outline-none
                      hover:bg-[#1F2937] hover:placeholder:text-white
                       hover:text-white  cursor-pointer"
                    value={inputValue}
                    min={5}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Enter your task"
                  />
                  <button
                    onClick={() => onAddTask(inputValue)}
                    className=" w-20 relative p-1 bg-[#6366F1]
                      ml-5 mr-5 rounded-xl
                     text-white hover:bg-[#1F2937] hover:border-[#6366F1] hover:border
                      cursor-pointer"
                  >
                    Add
                  </button>
                  <button
                    className=" w-20 relative bg-red-400 p-1
                      rounded-xl text-[#1F2937]  cursor-pointer hover:text-red-400 hover:bg-[#1F2937]
                       hover:border-[#6366F1] hover:border"
                    onClick={() => setShowInput(false)}
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
          <article
            className="w-full text-white flex justify-center  flex-col 
            pt-5 mt-8 relative text-xl overflow-x-auto"
          >
            <div
              className="w-full  max-[640px]:max-w-xs sm:max-w-3xl relative mx-auto pt-2 pb-5 px-4 bg-[#494e57] 
              rounded-2xl mb-[calc(80px+24px+env(safe-area-inset-bottom))]"
            >
              <div
                className=" hidden sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6 sm:py-2
               sm:border-b sm:border-[#1a1c1f] font-semibold text-white  "
              >
                <div className=" flex justify-start md:relative md:left-3 ">
                  <span>Title</span>
                </div>
                <div className="flex justify-center md:relative md:left-8">
                  <span>Expiration Date</span>
                </div>
                <div className="flex justify-center md:relative md:left-8">
                  <span>Important</span>
                </div>
                <div className="flex justify-center">
                  <span>Action</span>
                </div>
              </div>
              <div>
                {tasks.length === 0 ? (
                  <div className="text-left ml-4  py-1.5 h-8 items-center text-gray-400">
                    Add a task
                  </div>
                ) : (
                  tasks.map((task, index) => (
                    <div
                      className=" flex flex-col h-48 sm:h-14  gap-3 p-4 my-3 bg-[#3a3f47] rounded-xl border border-[#2c3038]
                      sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6 sm:items-center sm:bg-transparent sm:p-0
                         sm:border-b sm:border-[#1a1c1f] sm:my-0 sm:rounded-none sm:border-0 "
                      key={index}
                    >
                      <div className="flex  items-center sm:justify-start w-full md:w-auto">
                        <button
                          onClick={() => toggleCompleted(index)}
                          className="relative sm:right-5 sm:ml-0.5  cursor-pointer shrink-0"
                        >
                          {!task.isCompleted ? <Circle /> : <CircleCheckBig />}
                        </button>

                        <input
                          className={` w-full md:w-auto p-1  m-1 outline-0 rounded-xl
                             hover:border-2 relative 
                            
                             hover:border-gray-200 bg-transparent text-white ${!task.isCompleted ? "" : "line-through"}`}
                          type="text"
                          value={task.text}
                          onChange={(e) => onChangeTask(e.target.value, index)}
                        />
                        <div className="flex justify-center sm:hidden ">
                          <button
                            onClick={() => deleteTask(index)}
                            className="cursor-pointer"
                          >
                            <Trash2 className="text-[#E60000]" />
                          </button>
                        </div>
                      </div>

                      <div className=" w-full flex justify-between  sm:justify-center items-center
                        relative ">
                        <div
                          className="w-full flex items-center 
                          sm:justify-center  justify-between
                           text-center"
                        >
                          <span className="text-sm text-gray-400 sm:hidden mr-2 sm:mr-0">Expiration:</span>
                          <div className="flex items-center cursor-pointer
                           sm:translate-x-4 md:translate-x-10 ">
                            <input
                              onClick={() => {
                                const inputOpen = mobileInputRef.current.get(index);
                                if (inputOpen) {
                                  inputOpen.showPicker();
                                }
                              }}
                              ref={(element) => {
                                if (element) {
                                  mobileInputRef.current.set(index, element);
                                } else {
                                  mobileInputRef.current.delete(index);
                                }
                              }}
                              value={task.date}
                              onChange={(e) =>
                                handleDateChange(e.target.value, index)
                              }
                              className={`min-w-40 w-40 max-w-42 
                                   cursor-pointer bg-transparent
                                   outline-none ${!task.date ? "[&::-webkit-datetime-edit]:hidden" : ""}
                                   [&::-webkit-calendar-picker-indicator]:hidden`}
                              type="date"
                            />
                            <CalendarDays
                              onClick={() => {
                                const inputOpen = mobileInputRef.current.get(index);
                                if (inputOpen) {
                                  inputOpen.showPicker();
                                }
                              }}
                              size={20}
                              className=" relative text-blue-500 -translate-x-8 sm:-translate-x-2 right-1 sm:right-5 "
                            />
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-between sm:justify-center border-t
                       border-[#4c525d] sm:border-0 pt-5 sm:pt-0 md:left-6 relative">
                        <div className="flex items-center gap-4 sm:gap-0">
                          <span className="text-sm text-gray-400 sm:hidden">Options:</span>
                        </div>
                        <button
                          onClick={() => toggleImportant(task, index)}
                          className="cursor-pointer"
                        >
                          {!task.important ? (
                            <Star />
                          ) : (
                            <Star className="fill-yellow-400" />
                          )}
                        </button>
                      </div>
                      <div className="hidden justify-center sm:flex ">
                        <button
                          onClick={() => deleteTask(index)}
                          className="cursor-pointer"
                        >
                          <Trash2 className="text-[#E60000]" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </article>
        </main>
        <footer className="fixed right-0 left-0 bottom-0 p-2 border-t-[#31353a]
         text-gray-200 rounded-t-2xl  bg-[#1b1e22] backdrop-blur">
          <ul
            className="
              w-full
               flex flex-row items-center justify-between
               text-lg
               min-[600px]:text-2xl"
          >
            <SideBarMobile onClick={() => handleDashboard()}>
              <LayoutDashboard />
              <h2>General</h2>
            </SideBarMobile>
            <SideBarMobile>
              <ClipboardList />
              <h2>Tasks</h2>
            </SideBarMobile>
            <SideBarMobile onClick={() => handleSecurity()}>
              <Shield />
              <h2>Security</h2>
            </SideBarMobile>
            <SideBarMobile onClick={() => handleMyProfile()}>
              <User />
              <h2>User</h2>
            </SideBarMobile>
            <SideBarMobile onClick={() => setMoreOpen(true)}>
              <MoreHorizontal />
              <h2>More</h2>
            </SideBarMobile>
          </ul>
          <Drawer anchor="bottom"
            open={moreOpen}
            onClose={() => setMoreOpen(false)}
            ModalProps={{
              keepMounted: true,
            }}
            slotProps={{
              paper: {
                sx: {
                  bottom: "6rem",
                  height: "150px",
                  borderRadius: "16px 16px 0 0",
                  backgroundColor: "#1b1e22",
                  border: "1px solid #31353a",
                  color: "#fff",
                  padding: "10px 20px",
                },
              },
            }}
          >
            <div className="flex flex-col items-baseline  ">
              <button className=" w-full flex flex-row p-1.5 mt-4 gap-5 cursor-pointer hover:text-green-400 hover:rounded-2xl"
                onClick={() => handleHelp()}>
                <CircleHelp />
                <h2>Help</h2>
              </button>
              <div className="h-px w-full bg-gray-700 my-4" />
              <button className="w-full p-1.5 flex flex-row gap-5 text-amber-50  cursor-pointer hover:text-red-700 hover:rounded-2xl"
                onClick={() => handleLogoutClick()}>
                <LogOut className="translate-x-0.5" />
                <h2>Exit</h2>
              </button>
            </div>
          </Drawer>
        </footer>
      </div>
    </>
  );
}
export default Tasks;
