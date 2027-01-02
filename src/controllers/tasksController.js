import mongoose from "mongoose";
import task from "../models/Task.js";
import userScore from "../models/UserScore.js";

class TaskController {

  static subTasksPopulate = {
    path: "subTasks",
    populate: {
      path: 'questions',
      populate: {
        path: 'options',
        model: 'options'
      }
    }
  }

  static listTasks = async (req, res) => {
    try {
      const result = await task.find(req.query)
        .populate(this.subTasksPopulate);
      res.status(200).json(result);
    } catch (err) {
      res.status(500).send({message: err.message});
    }
  }

  static listTaskById = async (req, res) => {
    try {
      const result = await task.findById(req.params.id)
        .populate(this.subTasksPopulate);
      res.status(200).send(result);
    } catch (err) {
      res.status(400).send({message: `${err.message} - Id not not localized.`});
    }
  }

  static createTask = async (req, res) => {
    const taskController = new task(req.body);

    try {
      await taskController.save();
      res.status(201).send(taskController.toJSON());
    } catch (err) {
      res.status(500).send({message: `${err.message} - faild to create task.`});
    }
  }

  static updateTask = async (req, res) => {
    try {
      await task.findByIdAndUpdate(req.params.id, {$set: req.body});
      res.status(200).send({message: 'Task updated successfully'});
    } catch (err) {
      res.status(500).send({message: err.message});
    }
  }

  static deleteTask = async (req, res) => {
    try {
      await task.findByIdAndDelete(req.params.id);
      res.status(200).send({message: 'Task deleted successfully'});
    } catch (err) {
      res.status(500).send({message: err.message});
    }
  }

  static listByUserScore = async (req, res) => {
    try {
      // `new` is required: since Mongoose 7 (bson 5), calling ObjectId without it throws.
      const userId = new mongoose.Types.ObjectId(req.params.id);

      const result = await task.aggregate([{
        $lookup: {
          from: userScore.collection.name,
          localField: "_id",
          foreignField: "task",
          as: "userScore",
          pipeline: [
            {
              $match: {
                user: userId
              }
            }
          ],
        },
      }]);

      res.status(200).send(result);
    } catch (err) {
      console.error(err);
      res.status(400).send({message: `${err.message} - Id not not localized.`});
    }
  }
}

export default TaskController
