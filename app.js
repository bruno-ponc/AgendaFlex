const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");

const taskList = document.getElementById("taskList");

const navTasks = document.getElementById("navTasks");

const subtaskModal =
  document.getElementById("subtaskModal");

const modalSubtaskInput =
  document.getElementById("modalSubtaskInput");

const saveSubtaskBtn =
  document.getElementById("saveSubtaskBtn");

const cancelSubtaskBtn =
  document.getElementById("cancelSubtaskBtn");

let currentTaskIndex = null;

let tasks =
  JSON.parse(localStorage.getItem("tasks")) || [];

function saveTasks(){

  localStorage.setItem(
    "tasks",
    JSON.stringify(tasks)
  );

}

function renderNavigation(){

  navTasks.innerHTML = "";

  tasks.forEach((task, index) => {

    const li = document.createElement("li");

    li.innerHTML = `

      <button onclick="scrollToTask(${index})">

        ${task.completed ? '✅' : '📌'}
        ${task.title}

      </button>

    `;

    navTasks.appendChild(li);

  });

}

function scrollToTask(index){

  const element =
    document.getElementById(`task-${index}`);

  element.scrollIntoView({
    behavior:"smooth"
  });

}

window.scrollToTask = scrollToTask;

function renderTasks(){

  taskList.innerHTML = "";

  tasks.forEach((task, index) => {

    const li = document.createElement("li");

    li.classList.add("task");

    li.id = `task-${index}`;

    if(task.completed){
      li.classList.add("completed");
    }

    li.innerHTML = `

      <div class="task-top">

        <h3 class="
          task-title
          ${task.completed ? 'completed-text' : ''}
        ">
          ${task.title}
        </h3>

      <div class="task-actions">

        <button class="add-btn">
          Adicionar
        </button>

        <span class="separator">|</span>

        <button class="complete-btn">

          ${task.completed
            ? 'Desmarcar'
            : 'Concluir'}

        </button>

        <button class="delete-btn">
          Excluir
        </button>

      </div>

      </div>

      <div class="subtasks">

        ${task.subtasks.map((subtask, subIndex) => `

          <div class="subtask-item">

            <div class="subtask-left">

              <input
                type="checkbox"
                class="subtask-check"
                data-task="${index}"
                data-sub="${subIndex}"
                ${subtask.completed ? 'checked' : ''}
              >

              <span class="
                ${subtask.completed
                  ? 'completed-text'
                  : ''}
              ">
                ${subtask.title}
              </span>

            </div>

            <button
              class="subtask-delete"
              data-task="${index}"
              data-sub="${subIndex}"
            >
              Excluir
            </button>

          </div>

        `).join("")}

      </div>
    `;

    const addBtn =
      li.querySelector(".add-btn");

    addBtn.addEventListener(
      "click",
      () => {

        currentTaskIndex = index;

        modalSubtaskInput.value = "";

        subtaskModal.style.display = "flex";

        modalSubtaskInput.focus();

      }
    );

    const completeBtn =
      li.querySelector(".complete-btn");

    completeBtn.addEventListener(
      "click",
      () => {

        task.completed = !task.completed;

        saveTasks();

        renderTasks();

        renderNavigation();

      }
    );

    const deleteBtn =
      li.querySelector(".delete-btn");

    deleteBtn.addEventListener(
      "click",
      () => {

        const confirmDelete = confirm(
          "Deseja excluir esta tarefa?"
        );

        if(confirmDelete){

          tasks.splice(index, 1);

          saveTasks();

          renderTasks();

          renderNavigation();

        }

      }
    );

    const checks =
      li.querySelectorAll(".subtask-check");

    checks.forEach(check => {

      check.addEventListener(
        "change",
        (e) => {

          const taskIndex =
            e.target.dataset.task;

          const subIndex =
            e.target.dataset.sub;

          tasks[taskIndex]
            .subtasks[subIndex]
            .completed =
              e.target.checked;

          saveTasks();

          renderTasks();

        }
      );

    });

    const deleteSubtaskBtns =
      li.querySelectorAll(".subtask-delete");

    deleteSubtaskBtns.forEach(btn => {

      btn.addEventListener(
        "click",
        (e) => {

          const confirmDelete = confirm(
            "Excluir subtarefa?"
          );

          if(confirmDelete){

            const taskIndex =
              e.target.dataset.task;

            const subIndex =
              e.target.dataset.sub;

            tasks[taskIndex]
              .subtasks.splice(subIndex, 1);

            saveTasks();

            renderTasks();

          }

        }
      );

    });

    taskList.appendChild(li);

  });

}

addTaskBtn.addEventListener(
  "click",
  () => {

    if(taskInput.value.trim() === ""){

      alert("Digite uma tarefa.");

      taskInput.focus();

      return;
    }

    tasks.push({
      title:taskInput.value,
      completed:false,
      subtasks:[]
    });

    saveTasks();

    renderTasks();

    renderNavigation();

    taskInput.value = "";

  }
);

if("serviceWorker" in navigator){

  window.addEventListener(
    "load",
    () => {

      navigator.serviceWorker
        .register("./sw.js")
        .then(() => {

          console.log(
            "Service Worker registrado"
          );

        });

    }
  );

}

let deferredPrompt;

const installBtn =
  document.getElementById("installBtn");

window.addEventListener(
  "beforeinstallprompt",
  (e) => {

    e.preventDefault();

    deferredPrompt = e;

    installBtn.style.display = "block";

  }
);

installBtn.addEventListener(
  "click",
  async () => {

    if(!deferredPrompt){

      alert(
        "A instalação não está disponível."
      );

      return;
    }

    deferredPrompt.prompt();

    const choice =
      await deferredPrompt.userChoice;

    console.log(choice);

    deferredPrompt = null;

  }
);

saveSubtaskBtn.addEventListener(
  "click",
  () => {

    if(modalSubtaskInput.value.trim() === ""){

      alert("Digite uma subtarefa.");

      modalSubtaskInput.focus();

      return;
    }

    tasks[currentTaskIndex]
      .subtasks.push({

        title:modalSubtaskInput.value,

        completed:false

      });

    saveTasks();

    renderTasks();

    subtaskModal.style.display = "none";

  }
);

cancelSubtaskBtn.addEventListener(
  "click",
  () => {

    subtaskModal.style.display = "none";

  }
);

window.addEventListener(
  "click",
  (e) => {

    if(e.target === subtaskModal){

      subtaskModal.style.display = "none";

    }

  }
);

renderTasks();

renderNavigation();