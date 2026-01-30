import React from "react";
import { Table } from "antd";
import moment from "moment";
import { photoBase } from "../../feathers/REST";
import { withStyles, createUseStyles } from "react-jss";

const OperativeTableStyled = withStyles({})((props) => <Table {...props} />);

function OperativeTable(props) {
  const classes = useStyles(props);
  const { data } = props;
  const now = moment();

  const columns = [
    {
      title: <p className={classes.headertext}>Equipo - Sintoma</p>,
      key: "equipment_photo",
      render: ({ equipment_photo, equipment, symptoms }) => {
        return (
          <div className="d-flex justify-content-start align-items-center">
            <div className="roundImgContainer">
              <img src={photoBase + equipment_photo} alt="" />
            </div>
            <div
              className="font-weight-bold ml-2 calc"
              style={{ fontSize: 16 }}
            >
              <p className="equipement-text text-white">{equipment}</p>
              <p className="sympton-text text-white">{symptoms}</p>
            </div>
          </div>
        );
      },
    },
    {
      title: <p className={classes.headertext}>Estado</p>,
      key: "status",
      dataIndex: "status",
      render: (status) => {
        return <p className="text-white">{status}</p>;
      },
    },
    {
      title: <p className={classes.headertext}>Fecha FS</p>,
      key: "opening_date",
      dataIndex: "opening_date",
      render: (date) => {
        return (
          <p className="text-white">
            {moment(date).format("DD/MM/YYYY - h:mm[ ]a")}
          </p>
        );
      },
    },
    /*{
      title: <p className={classes.headertext}>Tiempo FS</p>,
      key: "opening_date",
      dataIndex: "opening_date",
      render: (opening_date) => {
        const created = moment(opening_date);
        const daysDiff = moment(now.diff(created));
        return (
          <div className="d-flex justify-content-center align-items-center flex-column">
            <p className="time-text text-white">
              {Number(daysDiff.format("D"))} días
            </p>
            <p className="time-text text-white">{daysDiff.format("H")} Horas</p>
            {Number(daysDiff.format("D")) <= 1 && (
              <p className="time-text text-white">
                {daysDiff.format("m")} Minutos
              </p>
            )}
          </div>
        );
      },
    },*/
  ];

  return (
    <OperativeTableStyled
      columns={columns}
      dataSource={data}
      pagination={false}
    />
  );
}

const useStyles = createUseStyles({
  headertext: {
    margin: 0,
    padding: 0,
  },
});

export default OperativeTable;
