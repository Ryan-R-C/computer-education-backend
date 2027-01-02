import userScores from "../models/UserScore.js";

class UserScoreController {

  static listUserScores = async (req, res) => {
    try {
      const result = await userScores.find(req.query);
      res.status(200).json(result);
    } catch (err) {
      res.status(500).send({message: err.message});
    }
  }

  static listUserScoreById = async (req, res) => {
    try {
      const result = await userScores.findById(req.params.id);
      res.status(200).send(result);
    } catch (err) {
      res.status(400).send({message: `${err.message} - Id not not localized.`});
    }
  }

  static createUserScore = async (req, res) => {
    const userScore = new userScores(req.body);

    try {
      await userScore.save();
      res.status(201).send(userScore.toJSON());
    } catch (err) {
      res.status(500).send({message: `${err.message} - faild to create userScore.`});
    }
  }

  static updateUserScore = async (req, res) => {
    try {
      await userScores.findByIdAndUpdate(req.params.id, {$set: req.body});
      res.status(200).send({message: 'UserScore updated successfully'});
    } catch (err) {
      res.status(500).send({message: err.message});
    }
  }

  static deleteUserScore = async (req, res) => {
    try {
      await userScores.findByIdAndDelete(req.params.id);
      res.status(200).send({message: 'UserScore deleted successfully'});
    } catch (err) {
      res.status(500).send({message: err.message});
    }
  }

  static createOrUpdateUser = async (req, res) => {
    const { user, task, hits, misses } = req.body;

    try {
      await userScores.findOneAndUpdate(
        {
          user: user,
          task: task,
        },
        {
          $set: {
            user,
            task
          },
          $inc: {
            hits,
            misses,
            level: 1
          }
        },
        { upsert: true }
      );
      res.status(200).send({message: 'UserScore created/updated successfully'});
    } catch (err) {
      res.status(500).send({message: err.message});
    }
  }
}

export default UserScoreController
