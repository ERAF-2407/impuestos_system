import React, { useState, FC, useEffect, ChangeEvent } from "react";
import {
  renderInput,
  renderSelect,
  renderSelectActivity,
} from "@/app/components/RenderField";
import axios from "axios";
import jwt from "jsonwebtoken";
import Carga from "@/app/components/Carga";

type Activity = {
  id: number;
  name: string;
  code: string;
};
type Division = {
  id: number;
  name: string;
  code: string;
};
type Group = {
  id: number;
  name: string;
  code: string;
};
type _Class = {
  id: number;
  name: string;
  code: string;
};
type Branch = {
  id: number;
  name: string;
  code: string;
};
interface ModalDocumentsProps {
  isVisible: boolean;
  onClose: () => void;
  onCreate: any;
}
let activityName: any = null;
let divisionName: any = null;
let groupName: any = null;
let _className: any = null;
let branchName: any = null;
let activityCode: any = null;
let divisionCode: any = null;
let groupCode: any = null;
let _classCode: any = null;
let branchCode: any = null;

const ModalCreateActivity: FC<ModalDocumentsProps> = ({
  isVisible,
  onClose,
  onCreate,
}) => {
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const fetchData = async (url: any, data: any) => {
    setIsLoading(true);
    try {
      const response = await axios.post(url, data, {
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (response.data.result) {
        setIsLoading(false);
        return JSON.parse(response.data.result);
      }
    } catch (error) {
      // console.error("Error fetching data:", error);
      setIsLoading(false);
      return null;
    }
    setIsLoading(false);
  };

  const [objectActivityError, setObjectActivityError] = useState("");
  const [objectDivisionError, setObjectDivisionError] = useState("");
  const [objectGroupError, setObjectGroupError] = useState("");
  const [objectClassError, setObjectClassError] = useState("");
  const [objectBranchError, setObjectBranchError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [activities, setActivities] = useState<Activity[]>([]);
  const [activity, setActivity] = useState<
    string | number | readonly string[] | undefined
  >("");
  const handleActivitiesChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setActivity(event.target.value);
    activityName = event.target.selectedOptions[0].dataset.name;
    activityCode = event.target.selectedOptions[0].dataset.code;
  };

  const [divisions, setDivisions] = useState<Division[]>([]);
  const [division, setDivision] = useState<
    string | number | readonly string[] | undefined
  >("");
  const handleDivisionsChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setDivision(event.target.value);
    divisionName = event.target.selectedOptions[0].dataset.name;
    divisionCode = event.target.selectedOptions[0].dataset.code;
  };

  const [groups, setGroups] = useState<Group[]>([]);
  const [group, setGroup] = useState<
    string | number | readonly string[] | undefined
  >("");
  const handleGroupsChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setGroup(event.target.value);
    groupName = event.target.selectedOptions[0].dataset.name;
    groupCode = event.target.selectedOptions[0].dataset.code;
  };

  const [classes, setClasses] = useState<_Class[]>([]);
  const [_class, _setClass] = useState<
    string | number | readonly string[] | undefined
  >("");
  const handleClassesChange = (event: ChangeEvent<HTMLSelectElement>) => {
    _setClass(event.target.value);
    _className = event.target.selectedOptions[0].dataset.name;
    _classCode = event.target.selectedOptions[0].dataset.code;
  };

  const [branches, setBranches] = useState<Branch[]>([]);
  const [branch, setBranch] = useState<
    string | number | readonly string[] | undefined
  >("");
  const handleBranchesChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setBranch(event.target.value);
    branchName = event.target.selectedOptions[0].dataset.name;
    branchCode = event.target.selectedOptions[0].dataset.code;
  };

  useEffect(() => {
    const fetchFirstSelection = async () => {
      const result: any = await fetchData(
        `${url}/search/economic/activities`,
        {}
      );
      if (result) {
        setActivities(result.sections);
      }
    };

    fetchFirstSelection();
  }, [url]);

  useEffect(() => {
    if (activity) {
      const fetchDivisions = async () => {
        const result: any = await fetchData(
          `${url}/search/economic/divisions`,
          {
            params: { activity_id: activity },
          }
        );
        if (result) {
          if (result.divisions.length != 0) {
            setDivisions(result.divisions);
          }
          const selectDivisionContainer = document.getElementById(
            "select_division_container"
          );
          if (selectDivisionContainer) {
            if (selectDivisionContainer.classList.contains("hidden") == false) {
              // selectDivisionContainer.classList.add("hidden")
              setDivision("");
            } else {
              selectDivisionContainer.classList.remove("hidden");
            }
          }
          const selectGroupContainer = document.getElementById(
            "select_group_container"
          );
          if (selectGroupContainer) {
            if (selectGroupContainer.classList.contains("hidden") == false) {
              selectGroupContainer.classList.add("hidden");
              setGroup("");
            }
          }
          const selectClassContainer = document.getElementById(
            "select_class_container"
          );
          if (selectClassContainer) {
            if (selectClassContainer.classList.contains("hidden") == false) {
              selectClassContainer.classList.add("hidden");
              _setClass("");
            }
          }
          const selectBranchContainer = document.getElementById(
            "select_branch_container"
          );
          if (selectBranchContainer) {
            if (selectBranchContainer.classList.contains("hidden") == false) {
              selectBranchContainer.classList.add("hidden");
              setBranch("");
            }
          }
        }
      };
      fetchDivisions();
    }
  }, [url, activity]);

  useEffect(() => {
    if (division) {
      const fetchGroup = async () => {
        const result: any = await fetchData(`${url}/search/economic/groups`, {
          params: { division_id: division },
        });
        if (result && result.groups.length != 0) {
          setGroups(result.groups);
          const selectGroupContainer = document.getElementById(
            "select_group_container"
          );
          if (selectGroupContainer) {
            if (!selectGroupContainer.classList.contains("hidden")) {
              setGroup("");
            } else {
              selectGroupContainer.classList.remove("hidden");
            }
          }
          const selectClassContainer = document.getElementById(
            "select_class_container"
          );
          if (selectClassContainer) {
            if (selectClassContainer.classList.contains("hidden") == false) {
              selectClassContainer.classList.add("hidden");
              _setClass("");
            }
          }
          const selectBranchContainer = document.getElementById(
            "select_branch_container"
          );
          if (selectBranchContainer) {
            if (selectBranchContainer.classList.contains("hidden") == false) {
              selectBranchContainer.classList.add("hidden");
              setBranch("");
            }
          }
        }
      };
      fetchGroup();
    }
  }, [url, division]);

  useEffect(() => {
    if (group) {
      const fetchClass = async () => {
        const result: any = await fetchData(`${url}/search/economic/classes`, {
          params: { group_id: group },
        });
        if (result) {
          if (result.classes.length !== 0) {
            setClasses(result.classes);

            const selectClassContainer = document.getElementById(
              "select_class_container"
            );
            if (selectClassContainer) {
              if (!selectClassContainer.classList.contains("hidden")) {
                _setClass("");
              } else {
                selectClassContainer.classList.remove("hidden");
              }
            }
            const selectBranchContainer = document.getElementById(
              "select_branch_container"
            );
            if (selectBranchContainer) {
              if (selectBranchContainer.classList.contains("hidden") == false) {
                selectBranchContainer.classList.add("hidden");
                setBranch("");
              }
            }
          }
        }
      };
      fetchClass();
    }
  }, [url, group]);

  useEffect(() => {
    if (_class) {
      const fetchBranch = async () => {
        const result: any = await fetchData(`${url}/search/economic/branches`, {
          params: { class_id: _class },
        });
        if (result) {
          if (result.branches.length !== 0) {
            setBranches(result.branches);
            const selectBranchContainer = document.getElementById(
              "select_branch_container"
            );
            if (selectBranchContainer) {
              selectBranchContainer.classList.remove("hidden");
            }
          }
        }
      };
      fetchBranch();
    }
  }, [url, _class]);

  const handleAddActivity = () => {
    onCreate(
      activity,
      division,
      group,
      _class,
      branch,
      activityName,
      divisionName,
      groupName,
      _className,
      branchName,
      activityCode,
      divisionCode,
      groupCode,
      _classCode,
      branchCode
    );
    setBranches([]);
    setActivity("");
    setDivision("");
    setGroup("");
    _setClass("");
    setBranch("");

    onClose();
  };

  if (!isVisible) return null;

  return (
    <>
      <div
        className="
  flex justify-center items-center
  h-screen fixed top-0 left-0 w-full
  bg-gray-100 bg-opacity-30 backdrop-blur-sm
  z-[1000]
  px-4 py-8
"
      >
        {isLoading && <Carga />}

        <div className="modal rounded-3xl max-w-4xl">
          <div
            id="modal_documents"
            className="p-6 bg-opacity-60 modal_declaration border round-modal shadow-2xl dark:border-bg-gray-900 relative"
          >
            <button
              className="absolute top-0 right-0 m-4 bg-transparent text-blue-900 font-bold py-2 px-4 rounded"
              onClick={() => {
                setActivity("");
                setDivision("");
                setGroup("");
                setBranch("");
                _setClass("");
                onClose();
              }}
            >
              X
            </button>
            <div>
              <h5 className="mb-10 sm:text-xl md:text-2xl text-lg font-bold text-center tracking-tight dark:text-blue-900  text-blue-900 ">
                Actividad Económica
              </h5>
              <div
                id="select_activity_name_container"
                className="mx-2 sm:mx-20 md:mx-20 select-container"
              >
                {objectActivityError && (
                  <p className="text-red-600  flex justify-center md:ml-36 sm:ml-36  text-xs sm:text-sm md:text-base">
                    {objectActivityError}
                  </p>
                )}
                {renderSelectActivity({
                  label: "Actividad Económica",
                  name: "activity_name",
                  value: activity,
                  onChange: handleActivitiesChange,
                  required: true,
                  options: activities,
                  error: objectActivityError,
                })}
              </div>
              <div
                id="select_division_container"
                className="mx-2 sm:mx-20 md:mx-20 select-container hidden text-xs sm:text-sm md:text-base"
              >
                {objectDivisionError && (
                  <p className="text-red-600  flex justify-center md:ml-36 sm:ml-36 ">
                    {objectDivisionError}
                  </p>
                )}
                {renderSelectActivity({
                  label: "División",
                  name: "division_name",
                  value: division,
                  onChange: handleDivisionsChange,
                  required: true,
                  options: divisions,
                  error: objectDivisionError,
                })}
              </div>
              <div
                id="select_group_container"
                className="mx-2 sm:mx-20 md:mx-20 select-container hidden text-xs sm:text-sm md:text-base"
              >
                {objectGroupError && (
                  <p className="text-red-600  flex justify-center md:ml-36 sm:ml-36 ">
                    {objectGroupError}
                  </p>
                )}
                {renderSelectActivity({
                  label: "Grupo",
                  name: "group_name",
                  value: group,
                  onChange: handleGroupsChange,
                  required: true,
                  options: groups,
                })}
              </div>
              <div
                id="select_class_container"
                className="mx-2 sm:mx-20 md:mx-20 select-container hidden text-xs sm:text-sm md:text-base"
              >
                {objectClassError && (
                  <p className="text-red-600  flex justify-center md:ml-36 sm:ml-36 ">
                    {objectClassError}
                  </p>
                )}
                {renderSelectActivity({
                  label: "Clase",
                  name: "class_name",
                  value: _class,
                  onChange: handleClassesChange,
                  required: true,
                  options: classes,
                })}
              </div>
              <div
                id="select_branch_container"
                className="mx-2 sm:mx-20 md:mx-20 select-container hidden text-xs sm:text-sm md:text-base"
              >
                {objectBranchError && (
                  <p className="text-red-600  flex justify-center md:ml-36 sm:ml-36 ">
                    {objectBranchError}
                  </p>
                )}
                {renderSelectActivity({
                  label: "Rama",
                  name: "branch_name",
                  value: branch,
                  onChange: handleBranchesChange,
                  required: true,
                  options: branches,
                })}
              </div>
              <div className="flex flex-col items-center p-4 mx-20"></div>
              <div className="flex justify-between sm:mx-24 md:mx-24 mx-2 mt-10">
                <button
                  className="bg-gray-300 sm:text-xl md:text-xl text-xs hover:bg-gray-400 dark:text-blue-900 text-gray-700 font-bold py-2 px-4 rounded-3xl ml-0"
                  onClick={() => {
                    setActivity("");
                    setDivision("");
                    setGroup("");
                    setBranch("");
                    onClose();
                  }}
                >
                  Cerrar
                </button>
                <a
                  className="bg-blue-500 sm:text-xl md:text-xl text-xs cursor-pointer hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-3xl"
                  onClick={() => {
                    if (!activity) {
                      setObjectActivityError("Seleccione una actividad");
                      return;
                    }
                    setObjectActivityError("");

                    if (!division) {
                      setObjectDivisionError("Seleccione una división");
                      return;
                    }
                    setObjectDivisionError("");

                    if (!group) {
                      setObjectGroupError("Seleccione un grupo");
                      return;
                    }
                    setObjectGroupError("");

                    if (!_class) {
                      setObjectClassError("Seleccione una clase");
                      return;
                    }
                    setObjectClassError("");

                    if (!branch) {
                      setObjectBranchError("Seleccione una rama");
                      return;
                    }
                    setObjectBranchError("");

                    handleAddActivity();
                  }}
                >
                  Crear
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ModalCreateActivity;
