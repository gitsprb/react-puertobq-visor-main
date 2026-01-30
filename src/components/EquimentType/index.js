import React, { useEffect, useState, Fragment } from "react";
import { Modal } from "antd";
import { createUseStyles } from "react-jss";
import { maintenance2 } from "../../feathers";
import OperativeTable from "../Tables/OperativeTable";
import OutTable from "../Tables/OutTable";
import {socket} from '../../feathers/REST'

function Index(props) {
  const { isOpen, onClose, selected, type, disp, use, dmg, updated} = props;
  const classes = useStyles(props);
  const [operative, setOperative] = useState([]);
  const [outService, setOutService] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [haveError, setHaveError] = useState(false);

  const fecthMaintnance = async (status) => {
    return await maintenance2.find({
      query: {
        $limit: 10,
        equipment_types_id: selected,
        status: status,
      },
    });
  };

  const fecthData = async () => {
    if(selected) {
      try {
        setIsLoading(true);
        setOperative([]);
        setOutService([]);
        const res = await fecthMaintnance([3, 4]);
        const resOut = await fecthMaintnance([1, 2]);
        setOperative(res.data);
        setOutService(resOut.data);
        setHaveError(false);
      } catch (e) {
        console.info(e);
        console.info(e.message);
        setHaveError(true);
      } finally {
        setIsLoading(false);
      }
    }
    
  };
  useEffect(() => {
    fecthData();
  }, [selected, updated]);

  return (
    <Modal
      width={1800}
      className={classes.modal}
      visible={isOpen}
      onCancel={onClose}
      bodyStyle={{ padding: 0 }}
    >
      <div className={classes.header}>
        <div className={classes.containerHeader}>
          <p className={classes.type}>{type}</p>
          <div className={classes.separator}>
            <p className={classes.type}> | </p>
          </div>
          <div className={classes.typeTwo}>
            <p className={classes.type}> Disp: {disp}</p>{" "}
            <div className={classes.row}>
              <div className={classes.type}>{use} </div>{" "}
              <div className={classes.separator}>-</div>
              <div className={classes.redText}> {dmg}</div>
            </div>
          </div>
        </div>
      </div>
      {isLoading ? (
        <div className={classes.containerBodyO}>Cargando...</div>
      ) : (
        <Fragment>
          {haveError ? (
            <div className={classes.containerBodyO} onClick={fecthData}>
              Reintentar
            </div>
          ) : (
            <Fragment>
              <div className="container-fluid">
                <div className="row p-3">
                  <div className="col-6 d-flex flex-column">
                    <p className={classes.titleSection}>FUERA DE SERVICIO (10 últimos eventos)</p>
                    <OutTable data={outService} />
                  </div>
                  <div className="col-6 d-flex flex-column">
                    <p className={classes.titleSection}>OPERATIVO (10 últimos eventos)</p>
                    <OperativeTable data={operative} />
                  </div>
                </div>
              </div>
            </Fragment>
          )}
        </Fragment>
      )}
    </Modal>
  );
}

const useStyles = createUseStyles({
  header: {
    backgroundColor: "rgb(20,50,86)",
    height: 50,
    width: "100%",
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  type: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
  },
  typeTwo: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
    display: "flex",
    justifyContent: "space-between",
  },
  containerHeader: {
    alignSelf: "center",
    display: "flex",
  },
  redText: {
    color: [["red"], "!important"],
    fontWeight: "bold",
  },
  separator: {
    color: "white",
    margin: "0 3px",
  },
  row: {
    display: "flex",
    color: "white",
    margin: "0 0 0 10px",
  },
  titleSection: {
    fontWeight: "bold",
    fontSize: 20,
    alignSelf: "center",
    margin: 0,
  },
  modal: {
    width: "100%",
    top: 10,
  },
  containerBodyO: {
    display: "flex",
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
    padding: 300,
  },
});

export default Index;
