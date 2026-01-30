import React, { Component } from "react";
import moment from "moment";
import { Table } from "antd";
import { host, photoBase } from "../../feathers/REST";

class IssueTable extends Component {
  now = moment();
  columns = [
    {
      title: "Equipo - Sintoma",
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
              <p className="equipement-text">{equipment}</p>
              <p className="sympton-text">{symptoms}</p>
            </div>
          </div>
        );
      },
    },
    {
      title: "Ubicación",
      key: "location",
      dataIndex: "location",
    },
    {
      title: "Estado",
      key: "status",
      dataIndex: "status",
      render: (status) => {
        return status;
      },
    },
    {
      title: "Fecha FS",
      key: "createdAt",
      dataIndex: "createdAt",
      render: (date) => {
        return moment(date).format("DD/MM/YYYY - h:mm[ ]a");
      },
    },
    // {
    //   title: "Tiempo FS",
    //   key: "createdAt",
    //   render: ({ createdAt }) => {
    //     const created = moment(createdAt);
    //     const daysDiff = moment(this.now.diff(created));
    //     return (
    //       <div className="d-flex justify-content-center align-items-center flex-column">
    //         <p className="time-text">{daysDiff.format("D")} días</p>
    //         <p className="time-text">{daysDiff.format("H")} Horas</p>
    //         <p className="time-text">{daysDiff.format("m")} Minutos</p>
    //       </div>
    //     );
    //   },
    // },
  ];

  render() {
    const { data } = this.props;
    return (
      <div class="home_table">
        <Table columns={this.columns} dataSource={data} pagination={false} />
      </div>
    );
  }
}

export default IssueTable;
